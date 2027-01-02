import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClsModule } from 'nestjs-cls';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { SubscriptionActiveGuard } from './modules/billing/guards/subscription-active.guard';
import { RolesModule } from './modules/roles/roles.module';
import { AuthModule } from './modules/auth/auth.module';
import { OrganizationModule } from './modules/organizations/organization.module';
import { PipelineModule } from './modules/pipelines/pipeline.module';
import { UserModule } from './modules/users/user.module';
import { CompanyModule } from './modules/companies/company.module';
import { ContactModule } from './modules/contacts/contact.module';
import { DealModule } from './modules/deals/deal.module';
import { FileModule } from './modules/files/file.module';
import { NoteModule } from './modules/notes/note.module';
import { getTypeOrmConfig } from './config/database.config';
import { BaseEntitySubscriber } from './common/subscribers/base-entity.subscriber';
import { TaskModule } from './modules/tasks/task.module';
import { SenderDomainModule } from './modules/sender-domains/sender-domain.module';
import { SenderEmailModule } from './modules/sender-emails/sender-email.module';
import { EmailModule } from './modules/emails/email.module';
import { ActivityModule } from './modules/activites/activity.module';
import { SdkModule } from './modules/sdk/sdk.module';
import { IntegrationsModule } from './modules/integrations/integrations.module';
import { NotificationModule } from './modules/notifications/notification.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { AssociationModule } from './modules/associations/association.module';
import { CustomPropertyModule } from './modules/custom-properties/custom-property.module';
import { SearchModule } from './modules/search/search.module';
import { EnquiryModule } from './modules/enquiries/enquiry.module';
import { NurtureModule } from './modules/nurtures/nurture.module';
import { LeadModule } from './modules/leads/lead.module';
import { CallLogModule } from './modules/call-logs/call-log.module';
import { ProductModule } from './modules/products/product.module';
import { TerritoryModule } from './modules/territories/territory.module';
import { SlaModule } from './modules/sla/sla.module';
import { TelephonyModule } from './modules/telephony/telephony.module';
import { ErpnextModule } from './modules/erpnext/erpnext.module';
import { WhatsAppModule } from './modules/whatsapp/whatsapp.module';
import { LeadSyncModule } from './modules/lead-sync/lead-sync.module';
import { BillingModule } from './modules/billing/billing.module';
import { AgentModule } from './modules/agent/agent.module';
import { AdminModule } from './modules/admin/admin.module';
import { CurrencyModule } from './modules/currency/currency.module';
import { CalendarModule } from './modules/calendar/calendar.module';
import { EnrichmentModule } from './modules/enrichment/enrichment.module';
import { SlackModule } from './modules/slack/slack.module';
import { CronModule } from './modules/cron/cron.module';
import { FormModule } from './modules/forms/form.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ClsModule.forRoot({ global: true, middleware: { mount: true } }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) =>
        getTypeOrmConfig(configService),
    }),
    AuthModule,
    RolesModule,
    OrganizationModule,
    PipelineModule,
    UserModule,
    CompanyModule,
    ContactModule,
    DealModule,
    FileModule,
    TaskModule,
    NoteModule,
    SenderDomainModule,
    SenderEmailModule,
    ActivityModule,
    EmailModule,
    SdkModule,
    IntegrationsModule,
    NotificationModule,
    DashboardModule,
    AssociationModule,
    CustomPropertyModule,
    SearchModule,
    EnquiryModule,
    NurtureModule,
    LeadModule,
    CallLogModule,
    ProductModule,
    TerritoryModule,
    SlaModule,
    TelephonyModule,
    ErpnextModule,
    WhatsAppModule,
    LeadSyncModule,
    BillingModule,
    AgentModule,
    AdminModule,
    CurrencyModule,
    CalendarModule,
    EnrichmentModule,
    SlackModule,
    CronModule,
    FormModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    BaseEntitySubscriber,
    {
      provide: APP_GUARD,
      useClass: SubscriptionActiveGuard,
    },
  ],
})
export class AppModule {}
