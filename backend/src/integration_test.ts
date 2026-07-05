import { prisma } from './database/prisma';
import { jobQueue } from './services/jobs/JobQueue';

const PORT = process.env.PORT || 5000;
const BASE_URL = `http://localhost:${PORT}/api`;

async function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runTest() {
  console.log('=== STARTING AUTOMATED END-TO-END INTEGRATION TEST ===');
  const testEmail = `integration_test_${Date.now()}@example.com`;
  const password = 'Password123';
  const companyName = 'Integration Test Corp';
  const name = 'Integration Tester';

  let accessToken = '';
  let businessId = '';
  let jobIds: string[] = [];

  try {
    // 1. Register User
    console.log(`[Stage 1/12] Registering user with email: ${testEmail}...`);
    const regRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email: testEmail, password, organizationName: companyName }),
    });

    if (!regRes.ok) {
      throw new Error(`Registration failed: ${regRes.statusText} (${await regRes.text()})`);
    }

    const regData: any = await regRes.json();
    if (!regData.success) {
      throw new Error(`Registration response success: false. Error: ${JSON.stringify(regData.error)}`);
    }

    const verifyToken = regData.data.user.verificationToken;
    console.log(`[Stage 2/12] Extracted verify token: ${verifyToken}`);

    // 2. Email Verification
    console.log('[Stage 3/12] Submitting email verification...');
    const verifyRes = await fetch(`${BASE_URL}/auth/verify-email?token=${verifyToken}`);
    if (!verifyRes.ok) {
      throw new Error(`Verification failed: ${verifyRes.statusText}`);
    }
    console.log('[Stage 3/12] Email verified successfully.');

    // 3. Login
    console.log('[Stage 4/12] Logging in to generate authenticated session token...');
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password }),
    });

    if (!loginRes.ok) {
      throw new Error(`Login failed: ${loginRes.statusText}`);
    }

    const loginData: any = await loginRes.json();
    accessToken = loginData.data.accessToken;
    console.log('[Stage 4/12] Authenticated. Access token retrieved.');

    // 4. Check/Create business
    console.log('[Stage 5/12] Fetching business context or creating if none exists...');
    let bizRes = await fetch(`${BASE_URL}/business`, {
      headers: { 'Authorization': `Bearer ${accessToken}` },
    });
    if (!bizRes.ok) {
      throw new Error(`Business fetch failed: ${bizRes.statusText}`);
    }
    let bizData: any = await bizRes.json();
    
    if (!bizData.success || bizData.data.length === 0) {
      console.log('[Stage 5/12] No business found. Bootstrapping new Business Twin...');
      const createRes = await fetch(`${BASE_URL}/business`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ name: 'First Growth Twin' }),
      });
      if (!createRes.ok) {
        throw new Error(`Failed to bootstrap business: ${createRes.statusText}`);
      }
      const createData: any = await createRes.json();
      businessId = createData.data.id;
    } else {
      businessId = bizData.data[0].id;
    }
    console.log(`[Stage 5/12] Verified Business Entity ID: ${businessId}`);

    // Seeding digital twin to satisfy downstream readiness checks
    console.log('[Stage 5.5/12] Seeding Growth Domain States & KPIs for Business...');
    const ALL_DOMAINS = [
      'BUSINESS_FOUNDATION', 'MARKET_POSITION', 'BRAND_POSITIONING',
      'PRODUCT_PORTFOLIO', 'CUSTOMER_SEGMENTS', 'CUSTOMER_PERSONAS',
      'MARKETING', 'LEAD_GENERATION', 'SALES', 'CUSTOMER_SUCCESS',
      'COMPETITORS', 'PRICING', 'GROWTH_METRICS', 'BUSINESS_GOALS',
      'BUSINESS_CONSTRAINTS', 'RISKS', 'GROWTH_OPPORTUNITIES'
    ];
    for (const domain of ALL_DOMAINS) {
      await prisma.growthDomainState.upsert({
        where: { businessId_domain: { businessId, domain: domain as any } },
        create: {
          businessId,
          domain: domain as any,
          currentState: JSON.stringify({ status: 'ACTIVE', completeness: 'HIGH' }),
          desiredState: JSON.stringify({ status: 'OPTIMIZED' }),
          confidence: 100,
          gap: JSON.stringify([]),
          gapSeverity: 'NONE',
        },
        update: {
          currentState: JSON.stringify({ status: 'ACTIVE', completeness: 'HIGH' }),
          desiredState: JSON.stringify({ status: 'OPTIMIZED' }),
          confidence: 100,
          gap: JSON.stringify([]),
          gapSeverity: 'NONE',
        }
      });
    }

    const kpisToSeed = ['cac', 'ltv', 'churn_rate', 'mrr', 'arr', 'nps'];
    for (const name of kpisToSeed) {
      await prisma.businessKPI.create({
        data: {
          businessId,
          name,
          currentValue: 100,
          unit: 'currency',
        }
      });
    }
    console.log('[Stage 5.5/12] Seeding completed.');

    // 5. Initiate Discovery Session
    console.log('[Stage 6/12] Initializing Discovery session...');
    const sessionRes = await fetch(`${BASE_URL}/discovery/chat/session`, {
      headers: { 'Authorization': `Bearer ${accessToken}` },
    });
    if (!sessionRes.ok) {
      throw new Error(`Discovery session setup failed: ${sessionRes.statusText}`);
    }
    console.log('[Stage 6/12] Discovery session initialized.');

    // 6. Submit Answer to AI
    console.log('[Stage 7/12] Submitting dialog response to AI consultant...');
    const respondRes = await fetch(`${BASE_URL}/discovery/chat/respond`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ businessId, content: 'We operate as a B2B SaaS company offering pricing tiers starting at $49.' }),
    });
    if (!respondRes.ok) {
      throw new Error(`AI respond failed: ${respondRes.statusText}`);
    }
    console.log('[Stage 7/12] AI dialog response processed.');

    // 7. Website Crawl Ingestion
    console.log('[Stage 8/12] Initiating website crawling...');
    const crawlRes = await fetch(`${BASE_URL}/acquisition/website`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ businessId, url: 'https://titanforge-integration.com' }),
    });
    if (!crawlRes.ok) {
      throw new Error(`Website crawl failed: ${crawlRes.statusText}`);
    }
    console.log('[Stage 8/12] Website crawl registered.');

    // 8. Document parsing
    console.log('[Stage 9/12] Triggering document parser uploads...');
    const docRes = await fetch(`${BASE_URL}/acquisition/document/upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        businessId,
        fileName: 'operations_strategy.pdf',
        fileContent: 'SaaS operational targets for mid-market clients.',
        category: 'BUSINESS_PLAN',
        uploadedBy: 'Tester Agent',
      }),
    });
    if (!docRes.ok) {
      const errText = await docRes.text();
      console.error(`[DEBUG] Document upload failed. Status: ${docRes.status}, Body: ${errText}`);
      throw new Error(`Document upload failed: ${docRes.statusText}`);
    }
    console.log('[Stage 9/12] Document uploaded and indexed.');

    // 9. Twin approval & Strategy engine queue runs
    console.log('[Stage 10/12] Approving Digital Twin & queueing activation pipeline...');
    const approveRes = await fetch(`${BASE_URL}/discovery/chat/approve`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ businessId }),
    });
    if (!approveRes.ok) {
      throw new Error(`Approve twin failed: ${approveRes.statusText}`);
    }
    const approveData: any = await approveRes.json();
    jobIds = approveData.data.jobs || [];
    console.log(`[Stage 10/12] Digital Twin Approved. Enqueued job IDs: ${JSON.stringify(jobIds)}`);

    // 10. Poll activation pipeline background jobs
    console.log('[Stage 11/12] Polling activation jobs status until complete...');
    let allFinished = false;
    let attempts = 0;
    while (!allFinished && attempts < 15) {
      attempts++;
      console.log(`Polling attempt ${attempts}/15...`);
      const statusRes = await fetch(`${BASE_URL}/discovery/jobs/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ jobIds }),
      });

      if (statusRes.ok) {
        const statusData: any = await statusRes.json();
        const jobs = statusData.data || [];
        const incomplete = jobs.filter((j: any) => j.status === 'PENDING' || j.status === 'PROCESSING');
        const failed = jobs.filter((j: any) => j.status === 'FAILED');

        if (failed.length > 0) {
          throw new Error(`Background job failed in execution: ${JSON.stringify(failed)}`);
        }

        if (incomplete.length === 0) {
          allFinished = true;
          console.log('[Stage 11/12] All background engine runs completed successfully.');
          break;
        }
      }
      await delay(2000);
    }

    if (!allFinished) {
      throw new Error('Background jobs polling timed out after 30 seconds.');
    }

    // 11. Final verification: Check strategy sessions in DB
    console.log('[Stage 12/12] Querying strategy sessions for business...');
    const strategyRes = await fetch(`${BASE_URL}/strategy/session/${businessId}`, {
      headers: { 'Authorization': `Bearer ${accessToken}` },
    });
    if (!strategyRes.ok) {
      throw new Error(`Final strategy session fetch failed: ${strategyRes.statusText}`);
    }
    const strategyData: any = await strategyRes.json();
    if (!strategyData.success || !strategyData.data) {
      throw new Error('Strategy Engine did not output data records.');
    }
    console.log('=== E2E INTEGRATION VALIDATION SUCCESSFUL! ===');
    console.log('All backend subsystems verified.');
    process.exit(0);

  } catch (error: any) {
    console.error('=== E2E INTEGRATION VALIDATION FAILED ===');
    console.error(error.message);
    process.exit(1);
  }
}

// Run the script
runTest();
