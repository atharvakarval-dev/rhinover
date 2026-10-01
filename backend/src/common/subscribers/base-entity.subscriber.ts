import { Injectable } from '@nestjs/common';
import {
  EventSubscriber,
  EntitySubscriberInterface,
  InsertEvent,
  UpdateEvent,
  DataSource,
} from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { BaseEntity } from '../entities/base.entity';
import { Auth } from '../enums/auth.enum';
import { CurrentUserContext } from 'src/common/interfaces/current-user-context.interface';

@Injectable()
@EventSubscriber()
export class BaseEntitySubscriber implements EntitySubscriberInterface<BaseEntity> {
  constructor(
    private readonly cls: ClsService,
    dataSource: DataSource,
  ) {
    dataSource.subscribers.push(this);
  }

  listenTo() {
    return BaseEntity;
  }

  beforeInsert(event: InsertEvent<BaseEntity>) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    if (currentUser && event.entity) {
      event.entity.createdBy = currentUser.id;
      event.entity.updatedBy = currentUser.id;
    }
  }

  beforeUpdate(event: UpdateEvent<BaseEntity>) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    if (currentUser && event.entity) {
      event.entity.updatedBy = currentUser.id;
    }
  }
}
