import { BadRequestException, ConflictException, forwardRef, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { TrackableType } from './enums/trackable-type.enum';
import { DealService } from '../deals/deal.service';
import { CompanyService } from '../companies/company.service';
import { ContactService } from '../contacts/contact.service';
import { NoteAssociation } from './entities/note-association.entity';
import { CreateAssociationDto } from './dto/create-association.dto';
import { NoteService } from './note.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

interface Trackable {
    trackableId: number;
    trackableType: TrackableType;
}

@Injectable()
export class NoteAssociationService {
    private readonly serviceMap: Record<TrackableType, any>;

    constructor(
        @InjectRepository(NoteAssociation)
        private readonly noteAssociationRepository: Repository<NoteAssociation>,
        @Inject(forwardRef(() => NoteService))
        private readonly noteService: NoteService,
        private readonly dealService: DealService,
        private readonly companyService: CompanyService,
        private readonly contactService: ContactService
    ) {
        this.serviceMap = {
            [TrackableType.DEAL]: this.dealService,
            [TrackableType.COMPANY]: this.companyService,
            [TrackableType.CONTACT]: this.contactService,
        };
    }

    async validate(associations: Trackable[]): Promise<void> {
        const associationGroups = associations.reduce((association, { trackableId, trackableType }) => {
            (association[trackableType] ||= []).push(trackableId);
            return association;
        }, {} as Record<TrackableType, number[]>);

        const promises = Object.entries(associationGroups).map(
            async ([trackableType, trackableIds]) => {
                const service = this.serviceMap[trackableType];
                if (!service) throw new BadRequestException({
                    message: `Unsupported ${trackableType.toLowerCase()} associations.`
                });

                const isValid = await service.isValidIds(trackableIds);
                if (!isValid) throw new BadRequestException({
                    message: `One or more ${trackableType.toLowerCase()} associations are invalid.`
                });
            }
        );
        await Promise.all(promises);
    }

    resolve(associations: NoteAssociation[]) {
        const associationGroups = associations.reduce((association, { trackableId, trackableType }) => {
            (association[trackableType] ||= []).push(trackableId);
            return association;
        }, {} as Record<TrackableType, number[]>);

        const promises = Object.entries(associationGroups).map(([trackableType, trackableIds]) => {
            const service = this.serviceMap[trackableType];
            return service.findByIds(trackableIds).then(entities => [trackableType, entities] as const)
        });
        return promises;
    }

    async create(noteId: number, associationParams: CreateAssociationDto) {
        const { trackableId, trackableType } = associationParams;

        const [, , existingAssociation] = await Promise.all([
            this.noteService.findById(noteId),
            this.validate([associationParams]),
            this.noteAssociationRepository.findOne({ where: { noteId, trackableId, trackableType } })
        ])

        if (existingAssociation) throw new ConflictException('Association already exists.');

        const association = this.noteAssociationRepository.create({ noteId, trackableId, trackableType });
        await this.noteAssociationRepository.save(association);

        return { id: association.id, message: 'Association created successfully.' };
    }

    async remove(noteId: number, associationId: number) {
        await this.noteService.findById(noteId);
        const result = await this.noteAssociationRepository.delete({ id: associationId, noteId });
        if (result.affected === 0) throw new NotFoundException("The association you're trying to remove does not exist.");
        return { message: 'Association removed successfully.' };
    }
}
