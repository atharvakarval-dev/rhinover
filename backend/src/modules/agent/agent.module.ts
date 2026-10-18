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

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ContactFact,
      ContactBrief,
      AgentTask,
      AgentConversation,
      AgentAiSettings,
      Lead,
    ]),
  ],
  controllers: [AgentController],
  providers: [AgentService, LlmService],
  exports: [AgentService, LlmService],
})
export class AgentModule {}
