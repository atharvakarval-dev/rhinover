import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository, QueryFailedError } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { SenderDomain } from './entities/sender-domain.entity';
import { CreateSenderDomainDto } from './dto/create-sender-domain.dto';
import { ListSenderDomainDto } from './dto/list-sender-domain.dto';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from 'src/common/interfaces/current-user-context.interface';

@Injectable()
export class SenderDomainService {
  constructor(
    @InjectRepository(SenderDomain)
    private senderDomainRepository: Repository<SenderDomain>,
    private readonly cls: ClsService,
  ) {}

  async create(createSenderDomainParams: CreateSenderDomainDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);

    const senderDomain = this.senderDomainRepository.create({
      organizationId: currentUser.organizationId,
      domain: createSenderDomainParams.domain,
    });

    try {
      await this.senderDomainRepository.save(senderDomain);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        hasDatabaseCode(error, '23505')
      ) {
        throw new ConflictException('Sender domain already exists.');
      }
      throw error;
    }

    return {
      message: 'Sender domain has been created successfully.',
    };
  }

  async findAll(params: ListSenderDomainDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const { status, serviceProvider, query } = params.filter || {};
    const [senderDomains, total] =
      await this.senderDomainRepository.findAndCount({
        where: {
          organizationId: currentUser.organizationId,
          ...(status && { status }),
          ...(serviceProvider && { serviceProvider }),
          ...(query && { domain: ILike(`%${query}%`) }),
        },
        take: params.take,
        skip: params.skip,
        order: { createdAt: 'DESC' },
      });
    return { senderDomains, total };
  }

  private async findById(id: number) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const senderDomain = await this.senderDomainRepository.findOne({
      where: {
        id,
        organizationId: currentUser.organizationId,
      },
    });
    if (!senderDomain) {
      throw new NotFoundException('Sender domain not found.');
    }
    return senderDomain;
  }

  async findOne(id: number) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const senderDomain = await this.senderDomainRepository.findOne({
      where: {
        id,
        organizationId: currentUser.organizationId,
      },
      relations: ['dnsRecords'],
    });

    if (!senderDomain) {
      throw new NotFoundException('Sender domain not found.');
    }
    return senderDomain;
  }

  async remove(id: number) {
    const senderDomain = await this.findById(id);
    await this.senderDomainRepository.remove(senderDomain);
    return { message: 'Sender domain has been removed successfully.' };
  }
}

function hasDatabaseCode(error: unknown, code: string): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === code
  );
}
