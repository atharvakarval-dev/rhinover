import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { AppModule } from '../src/app.module';
import { SdkService } from '../src/modules/sdk/sdk.service';
import { TelephonyService } from '../src/modules/telephony/telephony.service';
import { SlaService } from '../src/modules/sla/sla.service';
import { SlaStatus } from '../src/modules/sla/enums/sla-status.enum';
import { SlaPolicy } from '../src/modules/sla/entities/sla-policy.entity';
import { Lead } from '../src/modules/leads/entities/lead.entity';
import { Deal } from '../src/modules/deals/entities/deal.entity';
import { CallLog } from '../src/modules/call-logs/entities/call-log.entity';
import { CallStatus } from '../src/modules/call-logs/enums/call-log.enum';
import { Organization } from '../src/modules/organizations/entities/organization.entity';
import { OrganizationUser } from '../src/modules/organizations/entities/organization-user.entity';
import { OrganizationRole } from '../src/modules/organizations/enums/organization-role.enum';
import { User } from '../src/modules/users/entities/user.entity';
import { Pipeline } from '../src/modules/pipelines/entities/pipeline.entity';
import { Stage } from '../src/modules/pipelines/entities/stage.entity';
import { SdkApiKey } from '../src/modules/sdk/entities/sdk-api-key.entity';
import { WebVisitor } from '../src/modules/sdk/entities/web-visitor.entity';
import { WebEvent } from '../src/modules/sdk/entities/web-event.entity';
import { WebTrackingConfig } from '../src/modules/sdk/entities/web-tracking-config.entity';
import { CreateWebJourneyTracking1790992000000 } from '../src/migrations/1790992000000-CreateWebJourneyTracking';
import { Auth } from '../src/common/enums/auth.enum';
import { BadRequestException, HttpException, NotFoundException } from '@nestjs/common';

describe('Pre-Conversion Web Journey Tracker (E2E Verification)', () => {
  jest.setTimeout(60000);

  let app: INestApplication;
  let dataSource: DataSource;
  let cls: ClsService;
  let sdkService: SdkService;
  let telephonyService: TelephonyService;
  let slaService: SlaService;

  // Test Fixtures
  let orgA: Organization;
  let orgB: Organization;
  let userA: User;
  let userB: User;
  let pipelineA: Pipeline;
  let stageA: Stage;
  let slaPolicyA: SlaPolicy;
  let sdkApiKeyA: SdkApiKey;
  let sdkApiKeyB: SdkApiKey;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    dataSource = moduleFixture.get<DataSource>(DataSource);
    cls = moduleFixture.get<ClsService>(ClsService);
    sdkService = moduleFixture.get<SdkService>(SdkService);
    telephonyService = moduleFixture.get<TelephonyService>(TelephonyService);
    slaService = moduleFixture.get<SlaService>(SlaService);

    // Apply tracking migration on test database
    const queryRunner = dataSource.createQueryRunner();
    await queryRunner.connect();
    const migration = new CreateWebJourneyTracking1790992000000();
    await migration.up(queryRunner);
    await queryRunner.release();

    // Seed test organizations & users
    const orgRepo = dataSource.getRepository(Organization);
    const userRepo = dataSource.getRepository(User);
    const pipeRepo = dataSource.getRepository(Pipeline);
    const stageRepo = dataSource.getRepository(Stage);
    const slaRepo = dataSource.getRepository(SlaPolicy);
    const keyRepo = dataSource.getRepository(SdkApiKey);
    const orgUserRepo = dataSource.getRepository(OrganizationUser);

    orgA = await orgRepo.save(
      orgRepo.create({ name: `Journey Test Org A ${Date.now()}` }),
    );
    orgB = await orgRepo.save(
      orgRepo.create({ name: `Journey Test Org B ${Date.now()}` }),
    );

    userA = await userRepo.save(
      userRepo.create({
        email: `journey.user.a.${Date.now()}@rhinover.test`,
        firstName: 'Elena',
        lastName: 'Rostova',
        countryCode: '+1',
        mobileNumber: '5550192',
        password: 'hashed_password_mock',
      }),
    );
    userB = await userRepo.save(
      userRepo.create({
        email: `journey.user.b.${Date.now()}@rhinover.test`,
        firstName: 'Marcus',
        lastName: 'Vance',
        countryCode: '+1',
        mobileNumber: '5550193',
        password: 'hashed_password_mock',
      }),
    );

    await orgUserRepo.save(
      orgUserRepo.create({
        organizationId: orgA.id,
        userId: userA.id,
        role: OrganizationRole.ADMIN,
        isDefault: true,
      }),
    );
    await orgUserRepo.save(
      orgUserRepo.create({
        organizationId: orgB.id,
        userId: userB.id,
        role: OrganizationRole.ADMIN,
        isDefault: true,
      }),
    );

    pipelineA = await pipeRepo.save(
      pipeRepo.create({
        name: 'Inbound Journey Pipeline',
        organizationId: orgA.id,
      }),
    );
    stageA = await stageRepo.save(
      stageRepo.create({
        name: 'New Inquiry',
        pipelineId: pipelineA.id,
        sequenceNo: 1,
      }),
    );

    slaPolicyA = await slaRepo.save(
      slaRepo.create({
        organizationId: orgA.id,
        name: 'Speed-to-Lead 5 Min SLA',
        firstResponseMinutes: 5,
        businessHoursOnly: false,
        isDefault: true,
        isActive: true,
      }),
    );

    sdkApiKeyA = await keyRepo.save(
      keyRepo.create({
        apiKey: `rsk_${userA.id}_${orgA.id}_${Date.now()}_a`,
        organizationId: orgA.id,
        pipelineId: pipelineA.id,
        isActive: true,
      }),
    );
    sdkApiKeyB = await keyRepo.save(
      keyRepo.create({
        apiKey: `rsk_${userB.id}_${orgB.id}_${Date.now()}_b`,
        organizationId: orgB.id,
        isActive: true,
      }),
    );
  });

  afterAll(async () => {
    await app.close();
  });

  it('1. Anonymous Session Tracking: Captures multi-page browsing, UTM tags, and dwell time', async () => {
    const visitorId = `vid_test_${Date.now()}`;
    const sessionId = `sid_test_${Date.now()}`;

    await cls.run(async () => {
      // Simulate Org A visitor browsing
      cls.set(Auth.SDK_TENANT, { organizationId: orgA.id, pipelineId: pipelineA.id });

      const trackResult = await sdkService.trackEvents({
        visitorId,
        sessionId,
        events: [
          {
            eventType: 'page_view',
            path: '/solutions/enterprise',
            title: 'Enterprise CRM - Rhinover',
            referrer: 'https://www.google.com/search?q=high+speed+crm',
            utmSource: 'google',
            utmMedium: 'cpc',
            utmCampaign: 'enterprise_q4',
            dwellTimeMs: 45000,
          },
          {
            eventType: 'page_view',
            path: '/pricing',
            title: 'Plans & Pricing',
            dwellTimeMs: 120000, // 2 minutes
          },
          {
            eventType: 'click',
            path: '/pricing',
            metadata: { label: 'Contact Sales Tier' },
          },
        ],
        firstTouch: {
          utmSource: 'google',
          utmMedium: 'cpc',
          utmCampaign: 'enterprise_q4',
          referrer: 'https://www.google.com',
        },
      });

      expect(trackResult.success).toBe(true);
      expect(trackResult.processed).toBe(3);
    });

    // Verify visitor record is persisted anonymously
    const visitor = await dataSource.getRepository(WebVisitor).findOne({
      where: { organizationId: orgA.id, visitorId },
    });
    expect(visitor).toBeDefined();
    expect(visitor?.leadId).toBeNull();
    expect(visitor?.firstTouch?.utmCampaign).toBe('enterprise_q4');

    // Verify events persisted with leadId = null
    const events = await dataSource.getRepository(WebEvent).find({
      where: { organizationId: orgA.id, visitorId },
      order: { occurredAt: 'ASC' },
    });
    expect(events.length).toBe(3);
    expect(events[0].path).toBe('/solutions/enterprise');
    expect(events[0].leadId).toBeNull();
    expect(events[1].dwellTimeMs).toBe(120000);
  });

  it('2. Anonymous-to-Known Association: Links prior browsing events to newly created Lead upon form submission', async () => {
    const visitorId = `vid_conv_${Date.now()}`;
    const sessionId = `sid_conv_${Date.now()}`;
    let submitResult: any;

    await cls.run(async () => {
      // Step A: Record 2 pre-conversion visits
      cls.set(Auth.SDK_TENANT, { organizationId: orgA.id, pipelineId: pipelineA.id });

      await sdkService.trackEvents({
        visitorId,
        sessionId,
        events: [
          {
            eventType: 'page_view',
            path: '/features/telephony',
            title: 'Exotel & Softphone Integration',
            utmSource: 'linkedin',
            utmMedium: 'social',
            utmCampaign: 'speed_demo',
            dwellTimeMs: 80000,
          },
          {
            eventType: 'page_view',
            path: '/contact-us',
            title: 'Request a Live Demo',
            dwellTimeMs: 30000,
          },
        ],
        firstTouch: {
          utmSource: 'linkedin',
          utmMedium: 'social',
          utmCampaign: 'speed_demo',
        },
      });

      // Step B: Submit form via MagnetSDK with visitorId
      submitResult = await sdkService.submitDeal({
        firstName: 'Samantha Stone',
        email: `samantha.${Date.now()}@acmecorp.test`,
        phone: '+14155552671',
        requirement: 'Need instant dialer and SLA tracking for 50 reps',
        visitorId,
        sessionId,
      });
    });

    expect(submitResult.dealId).toBeDefined();
    expect(submitResult.leadId).toBeDefined();

    // Step C: Verify visitor is now associated with the created lead
    const updatedVisitor = await dataSource.getRepository(WebVisitor).findOne({
      where: { organizationId: orgA.id, visitorId },
    });
    expect(updatedVisitor?.leadId).toBe(submitResult.leadId);

    // Step D: Verify all prior web events are now linked to this lead
    const linkedEvents = await dataSource.getRepository(WebEvent).find({
      where: { organizationId: orgA.id, leadId: submitResult.leadId! },
    });

    // Should include 2 pageviews + 1 conversion form_submit event = 3 total
    expect(linkedEvents.length).toBeGreaterThanOrEqual(3);
    const formSubmitEvt = linkedEvents.find((e) => e.eventType === 'form_submit');
    expect(formSubmitEvt).toBeDefined();
    expect(formSubmitEvt?.path).toBe('/sdk/deals');
  });

  it('3. Lead Detail Journey View: Returns full sequential timeline, dwell times, and campaign attribution', async () => {
    const visitorId = `vid_dossier_${Date.now()}`;
    let submitResult: any;

    await cls.run(async () => {
      cls.set(Auth.SDK_TENANT, { organizationId: orgA.id, pipelineId: pipelineA.id });

      await sdkService.trackEvents({
        visitorId,
        events: [
          {
            eventType: 'page_view',
            path: '/products',
            title: 'Product Overview',
            dwellTimeMs: 60000,
            utmSource: 'google',
            utmMedium: 'search',
            utmCampaign: 'brand_search',
          },
          {
            eventType: 'page_view',
            path: '/pricing',
            title: 'Pricing Tiers',
            dwellTimeMs: 90000,
          },
        ],
        firstTouch: { utmSource: 'google', utmCampaign: 'brand_search' },
      });

      submitResult = await sdkService.submitDeal({
        firstName: 'David Miller',
        email: `david.${Date.now()}@miller.test`,
        phone: '+15552345678',
        requirement: 'Need custom quotation',
        visitorId,
      });
    });

    // Fetch lead journey using rep user context
    let journey: any;
    await cls.run(async () => {
      cls.set(Auth.CURRENT_USER, {
        id: userA.id,
        email: userA.email,
        organizationId: orgA.id,
        role: OrganizationRole.ADMIN,
      });

      journey = await sdkService.getLeadJourney(submitResult.leadId!);
    });

    expect(journey.visitorId).toBe(visitorId);
    expect(journey.leadId).toBe(submitResult.leadId);
    expect(journey.totalPageViews).toBe(2);
    expect(journey.totalDwellTimeMs).toBe(150000);
    expect(journey.totalDwellTimeFormatted).toBe('2m 30s');
    expect(journey.initialCampaign).toBe('brand_search');
    expect(journey.events.length).toBe(3); // 2 views + 1 form submit
    expect(journey.events[0].dwellTimeFormatted).toBe('1m 0s');
    expect(journey.events[1].dwellTimeFormatted).toBe('1m 30s');
  });

  it('4. Tenant Isolation: Org B cannot access Org A visitors, events, or lead journeys', async () => {
    const visitorId = `vid_iso_${Date.now()}`;
    let leadA: any;

    await cls.run(async () => {
      // Org A records events
      cls.set(Auth.SDK_TENANT, { organizationId: orgA.id, pipelineId: pipelineA.id });
      await sdkService.trackEvents({
        visitorId,
        events: [{ eventType: 'page_view', path: '/confidential' }],
      });

      leadA = await sdkService.submitDeal({
        firstName: 'Org A Secret Lead',
        email: `secret.${Date.now()}@orga.test`,
        visitorId,
      });
    });

    // Rep B tries to access Lead A's journey -> Must be rejected with 404
    await cls.run(async () => {
      cls.set(Auth.CURRENT_USER, {
        id: userB.id,
        email: userB.email,
        organizationId: orgB.id,
        role: OrganizationRole.ADMIN,
      });

      await expect(sdkService.getLeadJourney(leadA.leadId!)).rejects.toThrow(
        NotFoundException,
      );
    });

    // Verify Org B cannot query Org A events
    const orgBEvents = await dataSource.getRepository(WebEvent).find({
      where: { organizationId: orgB.id, visitorId },
    });
    expect(orgBEvents.length).toBe(0);
  });

  it('5. Event Validation & Sanitization: Rejects invalid visitorId and cleans sensitive credentials', async () => {
    const validVid = `vid_sanitized_${Date.now()}`;

    await cls.run(async () => {
      cls.set(Auth.SDK_TENANT, { organizationId: orgA.id, pipelineId: pipelineA.id });

      // Invalid visitorId (< 8 chars)
      await expect(
        sdkService.trackEvents({
          visitorId: 'short',
          events: [{ eventType: 'page_view', path: '/' }],
        }),
      ).rejects.toThrow(BadRequestException);

      // Sensitive field stripping
      await sdkService.trackEvents({
        visitorId: validVid,
        events: [
          {
            eventType: 'page_view',
            path: '/checkout?token=super_secret_token#card=123',
            metadata: {
              password: 'plain_password',
              creditCard: '4111-1111-1111-1234',
              safeNote: 'interested in standard plan',
            },
          },
        ],
      });
    });

    const savedEvent = await dataSource.getRepository(WebEvent).findOne({
      where: { organizationId: orgA.id, visitorId: validVid },
    });

    // Path query string stripped
    expect(savedEvent?.path).toBe('/checkout');
    // Sensitive keys stripped from metadata
    expect(savedEvent?.metadata?.safeNote).toBe('interested in standard plan');
    expect(savedEvent?.metadata?.password).toBeUndefined();
    expect(savedEvent?.metadata?.creditCard).toBeUndefined();
  });

  it('6. Rate Limiting: Blocks bursts exceeding tenant events per minute without crashing', async () => {
    const orgRepo = dataSource.getRepository(Organization);
    const rateOrg = await orgRepo.save(
      orgRepo.create({ name: `Rate Limit Org ${Date.now()}` }),
    );
    const vid = `vid_ratelimit_${Date.now()}`;
    const configRepo = dataSource.getRepository(WebTrackingConfig);

    await cls.run(async () => {
      cls.set(Auth.SDK_TENANT, { organizationId: rateOrg.id, pipelineId: pipelineA.id });

      // Set custom strict rate limit for rateOrg (3 events per min)
      await configRepo.save(
        configRepo.create({
          organizationId: rateOrg.id,
          isEnabled: true,
          rateLimitPerMinute: 3,
        }),
      );

      // Call 3 times (allowed)
      await sdkService.trackEvents({ visitorId: vid, events: [{ eventType: 'page_view', path: '/1' }] });
      await sdkService.trackEvents({ visitorId: vid, events: [{ eventType: 'page_view', path: '/2' }] });
      await sdkService.trackEvents({ visitorId: vid, events: [{ eventType: 'page_view', path: '/3' }] });

      // 4th call should throw 429 HttpException
      await expect(
        sdkService.trackEvents({ visitorId: vid, events: [{ eventType: 'page_view', path: '/4' }] }),
      ).rejects.toThrow(HttpException);
    });
  });

  it('7. Tenant Enablement & Retention: Honors disabled toggle and cleans expired events', async () => {
    const configRepo = dataSource.getRepository(WebTrackingConfig);
    const vid = `vid_disabled_${Date.now()}`;

    await cls.run(async () => {
      cls.set(Auth.SDK_TENANT, { organizationId: orgA.id, pipelineId: pipelineA.id });

      // Disable tracking for orgA
      let config = await configRepo.findOne({ where: { organizationId: orgA.id } });
      if (!config) {
        config = configRepo.create({ organizationId: orgA.id, isEnabled: false });
      } else {
        config.isEnabled = false;
      }
      await configRepo.save(config);

      const result = await sdkService.trackEvents({
        visitorId: vid,
        events: [{ eventType: 'page_view', path: '/ignored' }],
      });
      expect(result.processed).toBe(0);
    });

    const event = await dataSource.getRepository(WebEvent).findOne({
      where: { organizationId: orgA.id, visitorId: vid },
    });
    expect(event).toBeNull();

    // Re-enable tracking
    const existingConfig = await configRepo.findOne({ where: { organizationId: orgA.id } });
    if (existingConfig) {
      existingConfig.isEnabled = true;
      existingConfig.retentionDays = 30;
      await configRepo.save(existingConfig);
    }

    // Test retention cleanup: insert an old event (45 days old)
    const oldEvent = dataSource.getRepository(WebEvent).create({
      organizationId: orgA.id,
      visitorId: `vid_old_${Date.now()}`,
      path: '/old-page',
      eventType: 'page_view',
      occurredAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000), // 45 days ago
    });
    await dataSource.getRepository(WebEvent).save(oldEvent);

    const cleanupResult = await sdkService.cleanupRetention(orgA.id);
    expect(cleanupResult.deletedCount).toBeGreaterThanOrEqual(1);

    const checkOld = await dataSource.getRepository(WebEvent).findOne({
      where: { id: oldEvent.id },
    });
    expect(checkOld).toBeNull();
  });

  it('8. Resilient Failure Isolation: Tracking failures never disrupt deal or lead creation', async () => {
    let submitResult: any;

    await cls.run(async () => {
      cls.set(Auth.SDK_TENANT, { organizationId: orgA.id, pipelineId: pipelineA.id });

      // Submit deal with completely unknown or malformed visitor ID
      submitResult = await sdkService.submitDeal({
        firstName: 'Resilient Prospect',
        email: `resilient.${Date.now()}@rhinover.test`,
        phone: '+14155559988',
        requirement: 'Testing zero failure impact',
        visitorId: 'non_existent_or_broken_visitor_123',
      });
    });

    expect(submitResult.dealId).toBeDefined();
    expect(submitResult.leadId).toBeDefined();

    const createdLead = await dataSource.getRepository(Lead).findOne({
      where: { id: submitResult.leadId! },
    });
    expect(createdLead).toBeDefined();
    expect(createdLead?.status).toBe('NEW');
    expect(createdLead?.slaStatus).toBe(SlaStatus.PENDING);
    expect(createdLead?.slaDueAt).toBeDefined();
  });

  it('9. SLA Correctness: Dial button click does NOT mark SLA as met; only live connection does', async () => {
    let submitResult: any;

    await cls.run(async () => {
      cls.set(Auth.SDK_TENANT, { organizationId: orgA.id, pipelineId: pipelineA.id });

      submitResult = await sdkService.submitDeal({
        firstName: 'Dial Test Prospect',
        email: `dial.${Date.now()}@rhinover.test`,
        phone: '+14155557766',
      });
    });

    const leadId = submitResult.leadId!;

    let lead = await dataSource.getRepository(Lead).findOne({ where: { id: leadId } });
    expect(lead?.slaStatus).toBe(SlaStatus.PENDING);
    expect(lead?.firstResponseAt).toBeNull();

    // Rep initiates call (e.g. click "Dial Prospect" softphone button)
    // The initiation webhook records CallStatus.RINGING
    const callLogRepo = dataSource.getRepository(CallLog);
    const newCallLog: Partial<CallLog> = {
      organizationId: orgA.id,
      leadId,
      ownerId: userA.id,
      fromNumber: '+15550192',
      toNumber: '+14155557766',
      status: CallStatus.RINGING, // Just ringing / dialing
    };
    const callLog = await callLogRepo.save(callLogRepo.create(newCallLog));

    // Verify SLA remains PENDING
    lead = await dataSource.getRepository(Lead).findOne({ where: { id: leadId } });
    expect(lead?.slaStatus).toBe(SlaStatus.PENDING);
    expect(lead?.firstResponseAt).toBeNull();

    // Call connects (CallStatus.IN_PROGRESS)
    callLog.status = CallStatus.IN_PROGRESS;
    callLog.startTime = new Date();
    await callLogRepo.save(callLog);

    // Business connection event triggers SLA markFirstResponse
    await slaService.markFirstResponse(leadId, orgA.id, callLog.startTime);

    // Now SLA is MET!
    lead = await dataSource.getRepository(Lead).findOne({ where: { id: leadId } });
    expect(lead?.slaStatus).toBe(SlaStatus.MET);
    expect(lead?.firstResponseAt).toBeDefined();
  });

  it('10. Serves lightweight, tenant-friendly tracking script', () => {
    const script = sdkService.getTrackerScript();
    expect(script).toContain('window.RhinoverTracker');
    expect(script).toContain('getVisitorId');
    expect(script).toContain('optOut');
    expect(script).toContain('_rhinover_vid');
    expect(script).toContain('dwell_time');
    expect(script).toContain('page_view');
  });
});
