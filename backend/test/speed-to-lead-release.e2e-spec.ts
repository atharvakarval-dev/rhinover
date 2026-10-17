import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { AppModule } from '../src/app.module';
import { SdkService } from '../src/modules/sdk/sdk.service';
import { TelephonyService } from '../src/modules/telephony/telephony.service';
import { SlaStatus } from '../src/modules/sla/enums/sla-status.enum';
import { SlaPolicy, DEFAULT_WORKING_HOURS } from '../src/modules/sla/entities/sla-policy.entity';
import { ExotelSettings } from '../src/modules/telephony/entities/exotel-settings.entity';
import { Deal } from '../src/modules/deals/entities/deal.entity';
import { Lead } from '../src/modules/leads/entities/lead.entity';
import { CallLog } from '../src/modules/call-logs/entities/call-log.entity';
import { CallStatus } from '../src/modules/call-logs/enums/call-log.enum';
import { Organization } from '../src/modules/organizations/entities/organization.entity';
import { OrganizationUser } from '../src/modules/organizations/entities/organization-user.entity';
import { OrganizationRole } from '../src/modules/organizations/enums/organization-role.enum';
import { User } from '../src/modules/users/entities/user.entity';
import { Pipeline } from '../src/modules/pipelines/entities/pipeline.entity';
import { Stage } from '../src/modules/pipelines/entities/stage.entity';
import { SdkApiKey } from '../src/modules/sdk/entities/sdk-api-key.entity';
import { Auth } from '../src/common/enums/auth.enum';
import { BadRequestException } from '@nestjs/common';

describe('Speed-to-Lead & Exotel Integration (Release Verification)', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let cls: ClsService;
  let sdkService: SdkService;
  let telephonyService: TelephonyService;

  // Test Fixture IDs
  let orgA: Organization;
  let orgB: Organization;
  let userA: User;
  let userB: User;
  let pipelineA: Pipeline;
  let stageA: Stage;
  let slaPolicyA: SlaPolicy;
  let sdkApiKeyA: SdkApiKey;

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
    telephonyService = moduleFixture.get<TelephonyService>(TelephonyService);

    // Seed test organizations and pipelines
    const orgRepo = dataSource.getRepository(Organization);
    const userRepo = dataSource.getRepository(User);
    const pipeRepo = dataSource.getRepository(Pipeline);
    const stageRepo = dataSource.getRepository(Stage);
    const slaRepo = dataSource.getRepository(SlaPolicy);
    const keyRepo = dataSource.getRepository(SdkApiKey);

    orgA = await orgRepo.save(
      orgRepo.create({
        name: `Test Org SpeedToLead A ${Date.now()}`,
      }),
    );

    orgB = await orgRepo.save(
      orgRepo.create({
        name: `Test Org SpeedToLead B ${Date.now()}`,
      }),
    );

    userA = await userRepo.save(
      userRepo.create({
        email: `rep.a.${Date.now()}@rhinover.test`,
        firstName: 'Atharva',
        lastName: 'Rep',
        countryCode: '+91',
        mobileNumber: '9811122233',
        password: 'hashed_password_placeholder',
      }),
    );

    userB = await userRepo.save(
      userRepo.create({
        email: `rep.b.${Date.now()}@rhinover.test`,
        firstName: 'Competitor',
        lastName: 'Rep',
        countryCode: '+91',
        mobileNumber: '9844455566',
        password: 'hashed_password_placeholder',
      }),
    );

    const orgUserRepo = dataSource.getRepository(OrganizationUser);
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
        name: 'Inbound Inquiries Pipeline',
        organizationId: orgA.id,
      }),
    );

    stageA = await stageRepo.save(
      stageRepo.create({
        name: 'New Inbound Lead',
        pipelineId: pipelineA.id,
        sequenceNo: 1,
        probability: 10,
      }),
    );

    // Active 15-minute response SLA policy for Org A
    slaPolicyA = await slaRepo.save(
      slaRepo.create({
        name: '5-Minute Speed-to-Lead Policy',
        organizationId: orgA.id,
        firstResponseMinutes: 15,
        workingHours: DEFAULT_WORKING_HOURS,
        holidays: [],
        businessHoursOnly: false,
        isActive: true,
      }),
    );

    // SdkApiKey for Org A
    sdkApiKeyA = await keyRepo.save(
      keyRepo.create({
        apiKey: `rsk_test_${Date.now()}_alpha`,
        organizationId: orgA.id,
        pipelineId: pipelineA.id,
        isActive: true,
      }),
    );
  });

  afterAll(async () => {
    global.fetch = originalFetch;

    // Cleanup created test records
    try {
      await dataSource.query(`DELETE FROM "deals" WHERE "organization_id" IN ($1, $2);`, [orgA.id, orgB.id]);
      await dataSource.query(`DELETE FROM "leads" WHERE "organization_id" IN ($1, $2);`, [orgA.id, orgB.id]);
      await dataSource.query(`DELETE FROM "contacts" WHERE "organization_id" IN ($1, $2);`, [orgA.id, orgB.id]);
      await dataSource.query(`DELETE FROM "crm_exotel_settings" WHERE "organization_id" IN ($1, $2);`, [orgA.id, orgB.id]);
      await dataSource.query(`DELETE FROM "sla_policies" WHERE "organization_id" IN ($1, $2);`, [orgA.id, orgB.id]);
      await dataSource.query(`DELETE FROM "sdk_api_keys" WHERE "organization_id" IN ($1, $2);`, [orgA.id, orgB.id]);
      await dataSource.query(`DELETE FROM "stages" WHERE "pipeline_id" = $1;`, [pipelineA.id]);
      await dataSource.query(`DELETE FROM "pipelines" WHERE "organization_id" IN ($1, $2);`, [orgA.id, orgB.id]);
      await dataSource.query(`DELETE FROM "organizations_users" WHERE "organization_id" IN ($1, $2);`, [orgA.id, orgB.id]);
      await dataSource.query(`DELETE FROM "users" WHERE "id" IN ($1, $2);`, [userA.id, userB.id]);
      await dataSource.query(`DELETE FROM "organizations" WHERE "id" IN ($1, $2);`, [orgA.id, orgB.id]);
    } catch (_) {}

    await app.close();
  });

  // =========================================================================
  // 1. INBOUND CAPTURE: /sdk/submit-deal creates Lead & Deal
  // =========================================================================
  let createdDealId: number;
  let createdLeadId: number;

  it('1. Inbound Capture: Creates Lead and Deal via SDK with MAGNET_SDK source', async () => {
    // Run in CLS context representing SDK public tenant
    await cls.run(async () => {
      cls.set(Auth.SDK_TENANT, {
        organizationId: orgA.id,
        pipelineId: pipelineA.id,
      });

      const res = await sdkService.submitDeal({
        firstName: 'Rahul Sharma',
        email: 'rahul.sharma@enterprise.in',
        phone: '+919988776655',
        requirement: 'Urgent 20-seat fleet rollout inquiry',
      });

      expect(res).toBeDefined();
      expect(res.dealId).toBeDefined();
      createdDealId = res.dealId!;
      createdLeadId = res.leadId!;
    });

    const dealRepo = dataSource.getRepository(Deal);
    const leadRepo = dataSource.getRepository(Lead);

    const deal = await dealRepo.findOne({ where: { id: createdDealId } });
    expect(deal).not.toBeNull();
    expect(deal!.source).toBe('MAGNET_SDK');
    expect(deal!.organizationId).toBe(orgA.id);

    const lead = await leadRepo.findOne({
      where: { email: 'rahul.sharma@enterprise.in', organizationId: orgA.id },
    });
    expect(lead).not.toBeNull();
    expect(lead!.source).toBe('MAGNET_SDK');
    expect(lead!.leadTemperature).toBe('HOT');
  });

  // =========================================================================
  // 2. SLA INITIALIZATION: SLA starts PENDING with future slaDueAt
  // =========================================================================
  it('2. SLA Initialization: Starts in PENDING state with countdown timestamp', async () => {
    const dealRepo = dataSource.getRepository(Deal);
    const leadRepo = dataSource.getRepository(Lead);

    const deal = await dealRepo.findOne({ where: { id: createdDealId } });
    expect(deal!.slaStatus).toBe(SlaStatus.PENDING);
    expect(deal!.slaPolicyId).toBe(slaPolicyA.id);
    expect(deal!.slaDueAt).not.toBeNull();
    expect(deal!.firstResponseAt).toBeNull();
    expect(deal!.slaBreachedAt).toBeNull();

    // Verify due timestamp is in the future (~15 mins)
    const diffMs = new Date(deal!.slaDueAt!).getTime() - Date.now();
    expect(diffMs).toBeGreaterThan(10 * 60 * 1000); // at least 10 minutes out
    expect(diffMs).toBeLessThanOrEqual(16 * 60 * 1000);

    const lead = await leadRepo.findOne({ where: { id: createdLeadId } });
    expect(lead!.slaStatus).toBe(SlaStatus.PENDING);
    expect(lead!.firstResponseAt).toBeNull();
  });

  // =========================================================================
  // 3. DIALER SELECTION & FALLBACK
  // =========================================================================
  it('3. Dialer Selection: Rejects call when Exotel is disabled; succeeds when configured', async () => {
    const exoRepo = dataSource.getRepository(ExotelSettings);

    // Save disabled settings
    await exoRepo.save(
      exoRepo.create({
        organizationId: orgA.id,
        accountSid: 'EXO_ACC_TEST',
        apiKey: 'EXO_KEY_TEST',
        apiToken: 'EXO_TOKEN_TEST',
        callerId: '+918040001122',
        enabled: false,
      }),
    );

    // When disabled, call initiation should throw BadRequestException
    await cls.run(async () => {
      cls.set(Auth.CURRENT_USER, {
        id: userA.id,
        organizationId: orgA.id,
        email: userA.email,
      });

      await expect(
        telephonyService.initiateExotelCall({
          toNumber: '+919988776655',
          leadId: createdLeadId,
          dealId: createdDealId,
        }),
      ).rejects.toThrow(BadRequestException);
    });

    // Now enable Exotel settings
    await exoRepo.update({ organizationId: orgA.id }, { enabled: true });

    await cls.run(async () => {
      cls.set(Auth.CURRENT_USER, {
        id: userA.id,
        organizationId: orgA.id,
        email: userA.email,
      });

      const settings = await telephonyService.getExotelSettings();
      expect(settings).not.toBeNull();
      expect(settings!.enabled).toBe(true);
      expect(settings!.callerId).toBe('+918040001122');
      // Secret token should be masked
      expect(settings!.apiToken).toContain('••••••••');
    });
  });

  // =========================================================================
  // 4 & 5. ACTUAL CALL CONNECTION & SLA ACCURACY (NO FALSE POSITIVE ON CLICK!)
  // =========================================================================
  const testCallSid = 'exotel_call_sid_speedtolead_999';

  it('4 & 5. SLA Accuracy: Dial button click does NOT mark SLA as met; only live connection does', async () => {
    let interceptedUrl = '';
    let interceptedAuth = '';
    let interceptedBody = '';

    // Mock fetch for Exotel REST API
    global.fetch = jest.fn().mockImplementation((url, opts) => {
      interceptedUrl = String(url);
      interceptedAuth = opts?.headers?.Authorization || '';
      interceptedBody = opts?.body || '';

      return Promise.resolve({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            Call: {
              Sid: testCallSid,
              Status: 'queued',
            },
          }),
        text: () => Promise.resolve(''),
      } as any);
    });

    // Step A: Rep clicks Dial
    await cls.run(async () => {
      cls.set(Auth.CURRENT_USER, {
        id: userA.id,
        organizationId: orgA.id,
        email: userA.email,
      });

      const dialResult = await telephonyService.initiateExotelCall({
        toNumber: '+919988776655',
        leadId: createdLeadId,
        dealId: createdDealId,
      });

      expect(dialResult.callSid).toBe(testCallSid);
      expect(dialResult.message).toContain('Exotel is dialing your phone');
    });

    // Verify REST API call format
    expect(interceptedUrl).toContain('/v1/Accounts/EXO_ACC_TEST/Calls/connect.json');
    expect(interceptedAuth).toContain('Basic');
    expect(interceptedBody).toContain('To=919988776655');

    // CRITICAL SLA VERIFICATION:
    // Right after initiateExotelCall, SLA MUST REMAIN PENDING! (Rep has not picked up yet)
    const dealRepo = dataSource.getRepository(Deal);
    const leadRepo = dataSource.getRepository(Lead);

    const dealAfterClick = await dealRepo.findOne({ where: { id: createdDealId } });
    expect(dealAfterClick!.slaStatus).toBe(SlaStatus.PENDING);
    expect(dealAfterClick!.firstResponseAt).toBeNull();

    const leadAfterClick = await leadRepo.findOne({ where: { id: createdLeadId } });
    expect(leadAfterClick!.slaStatus).toBe(SlaStatus.PENDING);
    expect(leadAfterClick!.firstResponseAt).toBeNull();

    // Step B: Live connection event arrives via Webhook (rep picked up, call bridged to lead)
    await telephonyService.handleExotelWebhook({
      CallSid: testCallSid,
      Status: 'in-progress',
    });

    // NOW the SLA MUST BE SATISFIED (MET)!
    const dealAfterConnect = await dealRepo.findOne({ where: { id: createdDealId } });
    expect(dealAfterConnect!.slaStatus).toBe(SlaStatus.MET);
    expect(dealAfterConnect!.firstResponseAt).not.toBeNull();

    const leadAfterConnect = await leadRepo.findOne({ where: { id: createdLeadId } });
    expect(leadAfterConnect!.slaStatus).toBe(SlaStatus.MET);
    expect(leadAfterConnect!.firstResponseAt).not.toBeNull();
  });

  // =========================================================================
  // 6. CALL ACTIVITY & TIMELINE PERSISTENCE
  // =========================================================================
  it('6. Call Activity: Call duration, recording, and timeline notes are persisted', async () => {
    // Webhook delivers completed call with audio recording
    await telephonyService.handleExotelWebhook({
      CallSid: testCallSid,
      Status: 'completed',
      Duration: '142',
      RecordingDuration: '142',
      RecordingUrl: 'https://s3.exotel.com/recordings/call_rec_999.mp3',
    });

    const callLogRepo = dataSource.getRepository(CallLog);
    const callLog = await callLogRepo.findOne({ where: { callSid: testCallSid } });

    expect(callLog).not.toBeNull();
    expect(callLog!.status).toBe(CallStatus.COMPLETED);
    expect(callLog!.recordingDuration).toBe(142);
    expect(callLog!.recordingUrl).toBe('https://s3.exotel.com/recordings/call_rec_999.mp3');

    // Rep saves meeting summary notes
    await cls.run(async () => {
      cls.set(Auth.CURRENT_USER, {
        id: userA.id,
        organizationId: orgA.id,
        email: userA.email,
      });

      await telephonyService.updateCallNotes(
        testCallSid,
        'Prospect agreed to pilot. Moving deal to Demo stage.',
      );
    });

    const updatedLog = await callLogRepo.findOne({ where: { callSid: testCallSid } });
    expect(updatedLog!.notes).toBe('Prospect agreed to pilot. Moving deal to Demo stage.');
  });

  // =========================================================================
  // 7. FAILURE HANDLING: Busy / No-Answer does NOT falsely mark SLA as MET
  // =========================================================================
  it('7. Failure Handling: Busy / No-Answer keeps SLA pending; duplicate webhooks are idempotent', async () => {
    const failedCallSid = 'exotel_call_busy_404';

    // Create a second uncontacted deal
    let secondDealId: number = 0;
    let secondLeadId: number = 0;

    await cls.run(async () => {
      cls.set(Auth.SDK_TENANT, {
        organizationId: orgA.id,
        pipelineId: pipelineA.id,
      });

      const res = await sdkService.submitDeal({
        firstName: 'Busy Prospect',
        email: 'busy.lead@enterprise.in',
        phone: '+919876500000',
        requirement: 'Followup call',
      });
      secondDealId = res.dealId!;
      secondLeadId = res.leadId!;
    });

    const leadRepo = dataSource.getRepository(Lead);
    const dealRepo = dataSource.getRepository(Deal);

    // Rep calls, but customer line is busy
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: () => Promise.resolve({ Call: { Sid: failedCallSid, Status: 'queued' } }),
      text: () => Promise.resolve(''),
    } as any);

    await cls.run(async () => {
      cls.set(Auth.CURRENT_USER, {
        id: userA.id,
        organizationId: orgA.id,
        email: userA.email,
      });

      await telephonyService.initiateExotelCall({
        toNumber: '+919876500000',
        leadId: secondLeadId,
        dealId: secondDealId,
      });
    });

    // Exotel reports busy status
    await telephonyService.handleExotelWebhook({
      CallSid: failedCallSid,
      Status: 'busy',
    });

    const callLogRepo = dataSource.getRepository(CallLog);
    const failedCallLog = await callLogRepo.findOne({ where: { callSid: failedCallSid } });
    expect(failedCallLog!.status).toBe(CallStatus.BUSY);

    // SLA MUST REMAIN PENDING! It should NEVER be marked as MET on busy/failed calls.
    const secondDeal = await dealRepo.findOne({ where: { id: secondDealId } });
    expect(secondDeal!.slaStatus).toBe(SlaStatus.PENDING);
    expect(secondDeal!.firstResponseAt).toBeNull();

    // Idempotent webhook delivery test (Exotel retries the same callback)
    await expect(
      telephonyService.handleExotelWebhook({
        CallSid: failedCallSid,
        Status: 'busy',
      }),
    ).resolves.not.toThrow();
  });

  // =========================================================================
  // 8. TENANT ISOLATION: Org B cannot access Org A records or telephony settings
  // =========================================================================
  it('8. Tenant Isolation: Org B rep cannot access Org A telephony settings or call logs', async () => {
    await cls.run(async () => {
      cls.set(Auth.CURRENT_USER, {
        id: userB.id,
        organizationId: orgB.id,
        email: userB.email,
      });

      // Org B should not see Org A's configured Exotel settings
      const settingsB = await telephonyService.getExotelSettings();
      expect(settingsB.isConfigured).toBe(false);
      expect(settingsB.enabled).toBe(false);
      expect(settingsB.accountSid).toBeNull();

      // Org B rep cannot initiate call on Org A's deal
      await expect(
        telephonyService.initiateExotelCall({
          toNumber: '+919988776655',
          dealId: createdDealId, // belongs to Org A
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
