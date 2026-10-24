import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AgentController } from './agent.controller';
import { OutboundAgentController } from './outbound-agent.controller';
import { AgentBuilderController } from './agent-builder.controller';
import { AgentService } from './agent.service';
import { OutboundAgentService } from './outbound-agent.service';
import { AgentBuilderService } from './agent-builder.service';
import { LlmService } from './llm.service';
import { ContactFact } from './entities/contact-fact.entity';
import { ContactBrief } from './entities/contact-brief.entity';
import { AgentTask } from './entities/agent-task.entity';
import { AgentConversation } from './entities/agent-conversation.entity';
import { AgentAiSettings } from './entities/agent-ai-settings.entity';
import { OutboundCampaign } from './entities/outbound-campaign.entity';
import { OutboundProspect } from './entities/outbound-prospect.entity';
import { OutboundEmailDraft } from './entities/outbound-email-draft.entity';
import { AgentDefinition } from './entities/agent-definition.entity';
import { AgentVersion } from './entities/agent-version.entity';
import { AgentTrigger } from './entities/agent-trigger.entity';
import { AgentRun } from './entities/agent-run.entity';
import { AgentRunEvent } from './entities/agent-run-event.entity';
import { Lead } from '../leads/entities/lead.entity';
import { Company } from '../companies/entities/company.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Deal } from '../deals/entities/deal.entity';
import { WebEvent } from '../sdk/entities/web-event.entity';
import { Task } from '../tasks/entities/task.entity';
import { TaskAssociation } from '../tasks/entities/task-association.entity';
import { Note } from '../notes/entities/note.entity';
import { NoteAssociation } from '../notes/entities/note-association.entity';
import { EmailAccount } from '../emails/entities/email-account.entity';
import { WhatsAppModule } from '../whatsapp/whatsapp.module';
import { ActivityModule } from '../activites/activity.module';
import { EmailModule } from '../emails/email.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ContactFact,
      ContactBrief,
      AgentTask,
      AgentConversation,
      AgentAiSettings,
      OutboundCampaign,
      OutboundProspect,
      OutboundEmailDraft,
      AgentDefinition,
      AgentVersion,
      AgentTrigger,
      AgentRun,
      AgentRunEvent,
      Lead,
      Company,
      Contact,
      Deal,
      WebEvent,
      Task,
      TaskAssociation,
      Note,
      NoteAssociation,
      EmailAccount,
    ]),
    WhatsAppModule,
    ActivityModule,
    EmailModule,
  ],
  controllers: [
    AgentController,
    OutboundAgentController,
    AgentBuilderController,
  ],
  providers: [
    AgentService,
    OutboundAgentService,
    AgentBuilderService,
    LlmService,
  ],
  exports: [
    AgentService,
    OutboundAgentService,
    AgentBuilderService,
    LlmService,
  ],
})
export class AgentModule {}

