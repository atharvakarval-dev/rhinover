import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AgentController } from './agent.controller';
import { AgentService } from './agent.service';
import { LlmService } from './llm.service';
import { ContactFact } from './entities/contact-fact.entity';
import { ContactBrief } from './entities/contact-brief.entity';
import { AgentTask } from './entities/agent-task.entity';
import { AgentConversation } from './entities/agent-conversation.entity';
import { AgentAiSettings } from './entities/agent-ai-settings.entity';
import { Lead } from '../leads/entities/lead.entity';
import { WebEvent } from '../sdk/entities/web-event.entity';
import { Task } from '../tasks/entities/task.entity';
import { TaskAssociation } from '../tasks/entities/task-association.entity';
import { Note } from '../notes/entities/note.entity';
import { NoteAssociation } from '../notes/entities/note-association.entity';
import { WhatsAppModule } from '../whatsapp/whatsapp.module';
import { ActivityModule } from '../activites/activity.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ContactFact,
      ContactBrief,
      AgentTask,
      AgentConversation,
      AgentAiSettings,
      Lead,
      WebEvent,
      Task,
      TaskAssociation,
      Note,
      NoteAssociation,
    ]),
    WhatsAppModule,
    ActivityModule,
  ],
  controllers: [AgentController],
  providers: [AgentService, LlmService],
  exports: [AgentService, LlmService],
})
export class AgentModule {}
