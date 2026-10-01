import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Activity } from './entities/activity.entity';
import { ActivityService } from './activity.service';
import { ActivityController } from './activity.controller';
import { ActivityTimelineService } from './activity-timeline.service';
import { Note } from '../notes/entities/note.entity';
import { Task } from '../tasks/entities/task.entity';
import { Email } from '../emails/entities/email.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Company } from '../companies/entities/company.entity';
import { Deal } from '../deals/entities/deal.entity';
import { ActivityFollow } from './entities/activity-follow.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Activity,
      ActivityFollow,
      Note,
      Task,
      Email,
      Contact,
      Company,
      Deal,
    ]),
  ],
  controllers: [ActivityController],
  providers: [ActivityService, ActivityTimelineService],
  exports: [ActivityService],
})
export class ActivityModule {}
