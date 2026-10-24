import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SlackInstallation } from './entities/slack-installation.entity';
import { SlackChannel } from './entities/slack-channel.entity';
import { SlackService } from './slack.service';
import { SlackController } from './slack.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([SlackInstallation, SlackChannel]),
  ],
  providers: [SlackService],
  controllers: [SlackController],
  exports: [SlackService],
})
export class SlackModule {}
