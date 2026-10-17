import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { AppModule } from '../src/app.module';
import { SdkService } from '../src/modules/sdk/sdk.service';
import { SlaService } from '../src/modules/sla/sla.service';
import { DealService } from '../src/modules/deals/deal.service';
import { WhatsAppService } from '../src/modules/whatsapp/whatsapp.service';
import { SlaStatus } from '../src/modules/sla/enums/sla-status.enum';
import { Deal } from '../src/modules/deals/entities/deal.entity';
import { Pipeline } from '../src/modules/pipelines/entities/pipeline.entity';
import { Stage } from '../src/modules/pipelines/entities/stage.entity';
import { Organization } from '../src/modules/organizations/entities/organization.entity';
import { User } from '../src/modules/users/entities/user.entity';
import { OrganizationUser } from '../src/modules/organizations/entities/organization-user.entity';
import { OrganizationRole } from '../src/modules/organizations/enums/organization-role.enum';
import { SdkApiKey } from '../src/modules/sdk/entities/sdk-api-key.entity';
import { WhatsAppSettings } from '../src/modules/whatsapp/entities/whatsapp-settings.entity';
import { WhatsAppMessage } from '../src/modules/whatsapp/entities/whatsapp-message.entity';
import { Notification } from '../src/modules/notifications/entities/notification.entity';
import { Auth } from '../src/common/enums/auth.enum';

describe('Option C + D: Stage Dwell-Time SLAs & WhatsApp Custom Templates', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let cls: ClsService;
  let sdkService: SdkService;
  let slaService: SlaService;
  let dealService: DealService;
  let whatsAppService: WhatsAppService;

  let org: Organization;
  let user: User;
  let pipeline: Pipeline;
  let demoStage: Stage;
  let proposalStage: Stage;
  let sdkApiKey: SdkApiKey;

  const originalFetch = global.fetch;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    dataSource = moduleFixture.get<DataSource>(DataSource);
    cls = moduleFixture.get<ClsService>(ClsService);
    sdkService = moduleFixture.get<SdkService>(SdkService);
    slaService = moduleFixture.get<SlaService>(SlaService);
    dealService = moduleFixture.get<DealService>(DealService);
    whatsAppService = moduleFixture.get<WhatsAppService>(WhatsAppService);

    // Mock fetch for WhatsApp Cloud API outbound requests
    global.fetch = jest.fn().mockImplementation(() =>
      Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ messages: [{ id: 'wamid.test.123' }] }),
        text: () => Promise.resolve(''),
      } as any),
    );

    // Seed test fixtures
    const orgRepo = dataSource.getRepository(Organization);
    const userRepo = dataSource.getRepository(User);
    const orgUserRepo = dataSource.getRepository(OrganizationUser);
    const pipeRepo = dataSource.getRepository(Pipeline);
    const stageRepo = dataSource.getRepository(Stage);
    const keyRepo = dataSource.getRepository(SdkApiKey);

    org = await orgRepo.save(
      orgRepo.create({
        name: `Test Org Dwell & WhatsApp ${Date.now()}`,
      }),
    );

    user = await userRepo.save(
      userRepo.create({
        email: `manager.${Date.now()}@rhinover.test`,
        firstName: 'Vikram',
        lastName: 'Manager',
        countryCode: '+91',
        mobileNumber: '9988771122',
        password: 'hashed_pw_test',
      }),
    );

    await orgUserRepo.save(
      orgUserRepo.create({
        organizationId: org.id,
        userId: user.id,
        role: OrganizationRole.ADMIN,
        isDefault: true,
      }),
    );

    pipeline = await pipeRepo.save(
      pipeRepo.create({
        name: 'Enterprise Sales Pipeline',
        organizationId: org.id,
      }),
    );

    // Stage 1: Demo Scheduled (max dwell 24 hours)
    demoStage = await stageRepo.save(
      stageRepo.create({
        name: 'Demo Scheduled',
        pipelineId: pipeline.id,
        sequenceNo: 1,
        probability: 30,
        maxDwellHours: 24,
      }),
    );

    // Stage 2: Proposal Sent (max dwell 48 hours)
    proposalStage = await stageRepo.save(
      stageRepo.create({
        name: 'Proposal Sent',
        pipelineId: pipeline.id,
        sequenceNo: 2,
        probability: 70,
        maxDwellHours: 48,
      }),
    );

    // SDK Api Key
    sdkApiKey = await keyRepo.save(
      keyRepo.create({
        apiKey: `rsk_dwell_${Date.now()}`,
        organizationId: org.id,
        pipelineId: pipeline.id,
        isActive: true,
      }),
    );
  });

  afterAll(async () => {
    global.fetch = originalFetch;

    try {
      await dataSource.query(`DELETE FROM "notifications" WHERE "organization_id" = $1;`, [org.id]);
      await dataSource.query(`DELETE FROM "crm_whatsapp_messages" WHERE "organization_id" = $1;`, [org.id]);
      await dataSource.query(`DELETE FROM "crm_whatsapp_templates" WHERE "organization_id" = $1;`, [org.id]);
      await dataSource.query(`DELETE FROM "crm_whatsapp_settings" WHERE "organization_id" = $1;`, [org.id]);
      await dataSource.query(`DELETE FROM "deals" WHERE "organization_id" = $1;`, [org.id]);
      await dataSource.query(`DELETE FROM "leads" WHERE "organization_id" = $1;`, [org.id]);
      await dataSource.query(`DELETE FROM "contacts" WHERE "organization_id" = $1;`, [org.id]);
      await dataSource.query(`DELETE FROM "sdk_api_keys" WHERE "organization_id" = $1;`, [org.id]);
      await dataSource.query(`DELETE FROM "stages" WHERE "pipeline_id" = $1;`, [pipeline.id]);
      await dataSource.query(`DELETE FROM "pipelines" WHERE "organization_id" = $1;`, [org.id]);
      await dataSource.query(`DELETE FROM "organizations_users" WHERE "organization_id" = $1;`, [org.id]);
      await dataSource.query(`DELETE FROM "users" WHERE "id" = $1;`, [user.id]);
      await dataSource.query(`DELETE FROM "organizations" WHERE "id" = $1;`, [org.id]);
    } catch (_) {}

    await app.close();
  });

  // =========================================================================
  // OPTION C: STAGE DWELL-TIME SLAS
  // =========================================================================
  describe('Option C: Stage Dwell-Time SLAs', () => {
    let testDealId: number;

    it('1. Initializes Stage Dwell SLA countdown when deal is placed in stage with limit', async () => {
      await cls.run(async () => {
        cls.set(Auth.CURRENT_USER, {
          id: user.id,
          organizationId: org.id,
          email: user.email,
        });

        const res = await dealService.create({
          name: 'Acme Corp Cloud Expansion',
          pipelineId: pipeline.id,
          stageId: demoStage.id,
          amount: 50000,
          ownerId: user.id,
        });
        expect(res.message).toContain('successfully');
      });

      const dealRepo = dataSource.getRepository(Deal);
      const deal = await dealRepo.findOne({
        where: { name: 'Acme Corp Cloud Expansion', organizationId: org.id },
      });
      expect(deal).not.toBeNull();
      testDealId = deal!.id;

      expect(deal!.stageDwellStatus).toBe(SlaStatus.PENDING);
      expect(deal!.stageEnteredAt).not.toBeNull();
      expect(deal!.stageDwellDueAt).not.toBeNull();
      expect(deal!.stageDwellBreachedAt).toBeNull();

      // Dwell limit is 24 hours
      const diffHours =
        (new Date(deal!.stageDwellDueAt!).getTime() - new Date(deal!.stageEnteredAt).getTime()) /
        (1000 * 3600);
      expect(Math.round(diffHours)).toBe(24);
    });

    it('2. Flags stage dwell breach and notifies manager when dwell limit expires', async () => {
      const dealRepo = dataSource.getRepository(Deal);
      const notifRepo = dataSource.getRepository(Notification);

      // Simulate time passage: move stageDwellDueAt 2 hours in the past
      const pastDue = new Date(Date.now() - 2 * 3600 * 1000);
      await dealRepo.update({ id: testDealId }, { stageDwellDueAt: pastDue });

      // Run breach check
      const flagged = await slaService.checkStageDwellBreaches();
      expect(flagged).toBeGreaterThanOrEqual(1);

      // Verify deal status changed to BREACHED
      const updatedDeal = await dealRepo.findOne({ where: { id: testDealId } });
      expect(updatedDeal!.stageDwellStatus).toBe(SlaStatus.BREACHED);
      expect(updatedDeal!.stageDwellBreachedAt).not.toBeNull();

      // Verify manager notification created
      const notifs = await notifRepo.find({
        where: { organizationId: org.id, type: 'stage_dwell_breach' },
      });
      expect(notifs.length).toBeGreaterThanOrEqual(1);
      const notif = notifs[0];
      expect(notif.title).toContain('Stage SLA Breached');
      expect(notif.message).toContain('Demo Scheduled');
      expect(notif.meta.dealId).toBe(testDealId);
    });

    it('3. Resets dwell SLA countdown when deal moves to next stage with new dwell limit', async () => {
      await cls.run(async () => {
        cls.set(Auth.CURRENT_USER, {
          id: user.id,
          organizationId: org.id,
          email: user.email,
        });

        // Move deal to "Proposal Sent" stage (48 hours limit)
        await dealService.update(testDealId, { stageId: proposalStage.id });
      });

      const dealRepo = dataSource.getRepository(Deal);
      const movedDeal = await dealRepo.findOne({ where: { id: testDealId } });

      expect(movedDeal!.stageId).toBe(proposalStage.id);
      expect(movedDeal!.stageDwellStatus).toBe(SlaStatus.PENDING);
      expect(movedDeal!.stageDwellBreachedAt).toBeNull();

      // New due time should be ~48 hours from new stage entry
      const diffHours =
        (new Date(movedDeal!.stageDwellDueAt!).getTime() - new Date(movedDeal!.stageEnteredAt).getTime()) /
        (1000 * 3600);
      expect(Math.round(diffHours)).toBe(48);
    });

    it('4. Lists stagnant and at-risk deals via getStagnantDeals API', async () => {
      await cls.run(async () => {
        cls.set(Auth.CURRENT_USER, {
          id: user.id,
          organizationId: org.id,
          email: user.email,
        });

        const stagnantList = await slaService.getStagnantDeals();
        expect(stagnantList.length).toBeGreaterThanOrEqual(1);
        const dealInList = stagnantList.find((d) => d.id === testDealId);
        expect(dealInList).toBeDefined();
        expect(dealInList!.stage.name).toBe('Proposal Sent');
      });
    });
  });

  // =========================================================================
  // OPTION D: CUSTOM WHATSAPP INBOUND AUTO-RESPONDER TEMPLATES
  // =========================================================================
  describe('Option D: Custom WhatsApp Inbound Auto-Responder Templates', () => {
    it('1. Configures custom inbound greeting template with dynamic placeholders', async () => {
      const customTemplateText =
        'Hello {{firstName}}! Thanks for contacting {{companyName}} about {{requirement}}. Our specialist will call you by {{slaMinutes}}.';

      await cls.run(async () => {
        cls.set(Auth.CURRENT_USER, {
          id: user.id,
          organizationId: org.id,
          email: user.email,
        });

        const updated = await whatsAppService.updateSettings({
          enabled: true,
          phoneNumberId: '100000000001',
          accessToken: 'EAAG_TEST_TOKEN_XYZ',
          autoReplyEnabled: true,
          autoReplyTemplate: customTemplateText,
        });

        expect(updated.autoReplyEnabled).toBe(true);
        expect(updated.autoReplyTemplate).toBe(customTemplateText);

        const currentSettings = await whatsAppService.getSettings();
        expect(currentSettings.autoReplyEnabled).toBe(true);
        expect(currentSettings.autoReplyTemplate).toBe(customTemplateText);
      });
    });

    it('2. Supports creating and previewing reusable WhatsApp templates', async () => {
      await cls.run(async () => {
        cls.set(Auth.CURRENT_USER, {
          id: user.id,
          organizationId: org.id,
          email: user.email,
        });

        const template = await whatsAppService.createTemplate({
          name: 'Demo Followup Template',
          category: 'FOLLOW_UP',
          body: 'Hi {{firstName}}, great speaking with you regarding {{requirement}}! Here is your custom proposal for {{dealName}}.',
        });

        expect(template.id).toBeDefined();
        expect(template.name).toBe('Demo Followup Template');

        // Test preview rendering
        const preview = whatsAppService.previewTemplate({
          template: template.body,
          variables: {
            firstName: 'Rajesh',
            requirement: 'CRM Migration',
            dealName: 'Rajesh — CRM Migration',
          },
        });

        expect(preview.rendered).toBe(
          'Hi Rajesh, great speaking with you regarding CRM Migration! Here is your custom proposal for Rajesh — CRM Migration.',
        );
      });
    });

    it('3. Inbound SDK submission automatically dispatches custom interpolated WhatsApp greeting', async () => {
      let createdDealId: number = 0;

      await cls.run(async () => {
        cls.set(Auth.SDK_TENANT, {
          organizationId: org.id,
          pipelineId: pipeline.id,
        });

        const res = await sdkService.submitDeal({
          firstName: 'Ananya',
          email: 'ananya.sharma@startup.in',
          phone: '+919876543210',
          requirement: 'WhatsApp API Integration',
        });

        createdDealId = res.dealId!;
      });

      // Verify outbound WhatsApp message was recorded with custom template variables interpolated
      const msgRepo = dataSource.getRepository(WhatsAppMessage);
      const message = await msgRepo.findOne({
        where: {
          organizationId: org.id,
          toNumber: '+919876543210',
        },
        order: { createdAt: 'DESC' },
      });

      expect(message).not.toBeNull();
      // Verifies custom template was interpolated with prospect's first name & requirement!
      expect(message!.body).toContain('Hello Ananya!');
      expect(message!.body).toContain('WhatsApp API Integration');
      expect(message!.dealId).toBe(createdDealId);
    });

    it('4. Respects business autoReplyEnabled toggle when turned off', async () => {
      await cls.run(async () => {
        cls.set(Auth.CURRENT_USER, {
          id: user.id,
          organizationId: org.id,
          email: user.email,
        });

        // Disable auto-reply
        await whatsAppService.updateSettings({
          autoReplyEnabled: false,
        });
      });

      const msgRepo = dataSource.getRepository(WhatsAppMessage);
      const countBefore = await msgRepo.count({ where: { organizationId: org.id } });

      await cls.run(async () => {
        cls.set(Auth.SDK_TENANT, {
          organizationId: org.id,
          pipelineId: pipeline.id,
        });

        // Submit new deal with phone
        await sdkService.submitDeal({
          firstName: 'Silent Lead',
          email: 'silent@startup.in',
          phone: '+919999900000',
          requirement: 'No automated message expected',
        });
      });

      const countAfter = await msgRepo.count({ where: { organizationId: org.id } });
      // Count should NOT increase because auto-reply was disabled
      expect(countAfter).toBe(countBefore);
    });
  });
});
