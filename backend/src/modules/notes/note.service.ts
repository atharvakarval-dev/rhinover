import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, ILike, Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { Note } from './entities/note.entity';
import { CreateNoteDto } from './dto/create-note.dto';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from 'src/common/interfaces/current-user-context.interface';
import { FileService } from '../files/file.service';
import { TrackableType as FileTrackableType } from '../files/enums/trackable-type.enum';
import { TrackableType } from './enums/trackable-type.enum';
import { NoteAssociationService } from './note-association.service';
import { PatchNoteDto } from './dto/patch-note.dto';
import { ListNoteByTrackableDto } from './dto/list-note-by-trackable';
import { TrackableTypePluralMap } from './constants/trackable-type-plural-map.constant';
import { ListNoteDto } from './dto/list-note.dto';
import { Contact } from '../contacts/entities/contact.entity';
import { Company } from '../companies/entities/company.entity';
import { Deal } from '../deals/entities/deal.entity';
import { File as CrmFile } from '../files/entities/file.entity';
import { NoteMention } from './entities/note-mention.entity';
import { UserService } from '../users/user.service';
import { NotificationService } from '../notifications/notification.service';

@Injectable()
export class NoteService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Note)
    private readonly noteRepository: Repository<Note>,
    @InjectRepository(NoteMention)
    private readonly noteMentionRepository: Repository<NoteMention>,
    private readonly noteAssociationService: NoteAssociationService,
    @Inject(forwardRef(() => FileService))
    private readonly fileService: FileService,
    private readonly cls: ClsService,
    private readonly userService: UserService,
    private readonly notificationService: NotificationService,
  ) {}

  async create(params: CreateNoteDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const { associations, files, mentions, ...noteParams } = params;
    const mentionIds = [...new Set(mentions ?? [])];

    await Promise.all([
      this.noteAssociationService.validate(associations ?? []),
      this.fileService.validate(files ?? [], currentUser.organizationId),
      this.validateMentions(mentionIds),
    ]);

    let createdNoteId: number | undefined;
    await this.dataSource.transaction(async (manager) => {
      const note = manager.create(Note, {
        organizationId: currentUser.organizationId,
        ...noteParams,
        noteAssociations: associations,
      });
      await manager.save(note);
      createdNoteId = note.id;

      if (mentionIds.length) {
        await manager.save(
          NoteMention,
          mentionIds.map((userId) =>
            manager.create(NoteMention, {
              organizationId: currentUser.organizationId,
              noteId: note.id,
              userId,
            }),
          ),
        );
      }

      if (files?.length) {
        await this.fileService.createFiles(
          files,
          {
            organizationId: currentUser.organizationId,
            trackableId: note.id,
            trackableType: FileTrackableType.NOTE,
          },
          manager,
        );
      }
    });

    if (createdNoteId && mentionIds.length) {
      await this.notifyMentionedUsers(createdNoteId, mentionIds, currentUser);
    }

    return { message: 'Note has been created successfully.' };
  }

  async findById(id: number) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const note = await this.noteRepository.findOne({
      where: { id, organizationId: currentUser.organizationId },
    });
    if (!note) throw new NotFoundException('Note not found.');
    return note;
  }

  async findOne(id: number) {
    const note = await this.findById(id);
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const [files, mentions] = await Promise.all([
      this.fileService.findByTrackable(
        [id],
        FileTrackableType.NOTE,
        currentUser.organizationId,
      ),
      this.noteMentionRepository.find({
        where: { noteId: id, organizationId: currentUser.organizationId },
        select: { userId: true },
      }),
    ]);
    return {
      ...note,
      files,
      mentionUserIds: mentions.map(({ userId }) => userId),
    };
  }

  async findAll(params: ListNoteDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const query = params.filter?.query?.trim();
    const [notes, total] = await this.noteRepository.findAndCount({
      where: {
        organizationId: currentUser.organizationId,
        ...(query ? { note: ILike(`%${query}%`) } : {}),
      },
      relations: ['createdByUser'],
      order: { isPinned: 'DESC', createdAt: 'DESC' },
      take: params.take,
      skip: params.skip,
    });
    return { notes, total };
  }

  async patch(id: number, params: PatchNoteDto) {
    const note = await this.findById(id);
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const { mentions, ...noteParams } = params;
    const mentionIds =
      mentions === undefined ? undefined : [...new Set(mentions)];
    if (mentionIds !== undefined) await this.validateMentions(mentionIds);
    Object.assign(note, noteParams);
    await this.noteRepository.save(note);
    if (mentionIds !== undefined) {
      const existing = await this.noteMentionRepository.find({
        where: { organizationId: currentUser.organizationId, noteId: id },
      });
      const existingIds = new Set(existing.map((mention) => mention.userId));
      await this.noteMentionRepository.delete({
        organizationId: currentUser.organizationId,
        noteId: id,
      });
      if (mentionIds.length) {
        await this.noteMentionRepository.save(
          mentionIds.map((userId) =>
            this.noteMentionRepository.create({
              organizationId: currentUser.organizationId,
              noteId: id,
              userId,
            }),
          ),
        );
      }
      const newlyMentioned = mentionIds.filter(
        (userId) => !existingIds.has(userId),
      );
      await this.notifyMentionedUsers(id, newlyMentioned, currentUser);
    }
    return { message: 'Note has been updated successfully.' };
  }

  private async validateMentions(userIds: number[]): Promise<void> {
    if (userIds.length && !(await this.userService.isValidIds(userIds))) {
      throw new NotFoundException(
        'One or more mentioned users were not found.',
      );
    }
  }

  private async notifyMentionedUsers(
    noteId: number,
    userIds: number[],
    currentUser: CurrentUserContext,
  ): Promise<void> {
    const recipientIds = userIds.filter((userId) => userId !== currentUser.id);
    await Promise.all(
      recipientIds.map((userId) =>
        this.notificationService.create({
          organizationId: currentUser.organizationId,
          userId,
          title: 'You were mentioned in a note',
          message: 'A teammate mentioned you in a CRM note.',
          type: 'note.mention',
          meta: { noteId },
        }),
      ),
    );
  }

  async remove(id: number) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const note = await this.findById(id);
    await this.noteRepository.remove(note);
    const ownershipContext = {
      organizationId: currentUser.organizationId,
      trackableId: id,
      trackableType: FileTrackableType.NOTE,
    };
    await this.fileService.removeFiles(ownershipContext);
    return { message: 'Note has been removed successfully.' };
  }

  async isValidIds(ids: number[]): Promise<boolean> {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const count = await this.noteRepository.count({
      where: {
        id: In(ids),
        organizationId: currentUser.organizationId,
      },
    });
    return count === ids.length;
  }

  async findByTrackable(
    trackableId: number,
    trackableType: TrackableType,
    params: ListNoteByTrackableDto,
  ) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const [notes, total] = await this.noteRepository
      .createQueryBuilder('notes')
      .innerJoin(
        'notes.noteAssociations',
        'filterAssociation',
        'filterAssociation.trackableId = :trackableId AND filterAssociation.trackableType = :trackableType',
        { trackableId, trackableType },
      )
      .leftJoinAndSelect('notes.noteAssociations', 'noteAssociations')
      .leftJoinAndSelect('notes.createdByUser', 'createdByUser')
      .where('notes.organizationId = :organizationId', {
        organizationId: currentUser.organizationId,
      })
      .orderBy('notes.isPinned', 'DESC')
      .addOrderBy('notes.createdAt', 'DESC')
      .take(params.take)
      .skip(params.skip)
      .getManyAndCount();

    const noteAssociations = notes.flatMap(
      (note) => note.noteAssociations || [],
    );
    const noteAssociationPromises =
      this.noteAssociationService.resolve(noteAssociations);
    const noteAssociationResponse = await Promise.all(noteAssociationPromises);

    const associationGroups = noteAssociationResponse.reduce(
      (association, [trackableType, entities]) => {
        const entitiesMap = entities.reduce<
          Record<number, Contact | Company | Deal>
        >((entityMap, entity) => {
          entityMap[entity.id] = entity;
          return entityMap;
        }, {});
        association[trackableType] = entitiesMap;
        return association;
      },
      {} as Partial<
        Record<TrackableType, Record<number, Contact | Company | Deal>>
      >,
    );

    const noteIds = notes.map((note) => note.id);
    const files = await this.fileService.findByTrackable(
      noteIds,
      FileTrackableType.NOTE,
      currentUser.organizationId,
    );

    const noteFilesMap = files.reduce(
      (noteFiles, file) => {
        noteFiles[file.trackableId] ||= [];
        noteFiles[file.trackableId].push(file);
        return noteFiles;
      },
      {} as Record<number, CrmFile[]>,
    );

    notes.forEach((note) => {
      const associations: Record<
        string,
        Array<{ associationId: number } & Partial<Contact | Company | Deal>>
      > = {};
      note.noteAssociations.forEach((association) => {
        const trackableTypePlural =
          TrackableTypePluralMap[association.trackableType];
        associations[trackableTypePlural] ||= [];
        associations[trackableTypePlural].push({
          associationId: association.id,
          ...associationGroups[association.trackableType]?.[
            association.trackableId
          ],
        });
      });
      Object.assign(note, { associations, files: noteFilesMap[note.id] || [] });
    });

    return { notes, total };
  }
}
