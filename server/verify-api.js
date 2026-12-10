/**
 * End-to-End API Smoke Test for Vaulta Personal Finance Tracker
 * Run while backend server is active on port 4000:
 *   node verify-api.js
 */

const BASE_URL = process.env.API_URL || 'http://localhost:4000/api';

const request = async (method, path, body = null, token = null) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();
  return { status: res.status, headers: res.headers, data };
};

const assert = (condition, message) => {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
  console.log(`  [PASS] ${message}`);
};

const runTests = async () => {
  console.log('=== Starting Vaulta E2E API Verification ===\n');

  const uniqueEmail = `test_${Date.now()}@example.com`;
  let token = '';
  let spendableAccountId = '';
  let lockedAccountId = '';
  let txId = '';
  let goalId = '';

  try {
    // 1. Health Check
    console.log('1. Checking API Health...');
    const health = await request('GET', '/health');
    assert(health.status === 200 && health.data.success, 'GET /health returns 200 OK');

    // 2. Register & Login
    console.log('\n2. Testing Authentication...');
    const reg = await request('POST', '/auth/register', {
      firstName: 'TestUser',
      email: uniqueEmail,
      password: 'password123',
      baseCurrency: 'PHP',
    });
    assert(reg.status === 201 && reg.data.data?.token, 'POST /auth/register creates user & issues JWT');
    token = reg.data.data.token;

    // 3. Accounts & Available Balance Segregation
    console.log('\n3. Testing Accounts & Spendable Balance...');
    const acc1 = await request(
      'POST',
      '/accounts',
      { name: 'Cash Wallet', accountType: 'Cash', balance: 5000, includeInAvailableBalance: true },
      token
    );
    const acc2 = await request(
      'POST',
      '/accounts',
      { name: 'Vault Savings', accountType: 'Savings', balance: 15000, includeInAvailableBalance: false },
      token
    );
    spendableAccountId = acc1.data.data._id;
    lockedAccountId = acc2.data.data._id;

    const accountsList = await request('GET', '/accounts', null, token);
    assert(
      accountsList.data.meta.totalBalance === 20000 &&
        accountsList.data.meta.availableSpendableBalance === 5000,
      'Accounts segregate Total Balance (20,000) vs Available Spendable Balance (5,000)'
    );

    // 4. Transactions & Automatic Balance Rollback
    console.log('\n4. Testing Transactions & Balance Synchronization...');
    const createTx = await request(
      'POST',
      '/transactions',
      {
        account: spendableAccountId,
        type: 'expense',
        category: 'Food & Dining',
        amount: 500,
        description: 'Dinner test',
      },
      token
    );
    assert(
      createTx.status === 201 && createTx.data.meta.updatedAccountBalance === 4500,
      'Creating 500 expense deducts Cash Wallet from 5,000 to 4,500'
    );
    txId = createTx.data.data._id;

    const updateTx = await request('PUT', `/transactions/${txId}`, { amount: 200 }, token);
    assert(
      updateTx.status === 200 && updateTx.data.meta.updatedAccountBalance === 4800,
      'Editing expense to 200 rolls back and adjusts Cash Wallet to 4,800'
    );

    // 5. Budgets & Goals
    console.log('\n5. Testing Monthly Budgets & Savings Goals...');
    const budget = await request(
      'POST',
      '/budgets',
      { category: 'Food & Dining', monthlyLimit: 1000 },
      token
    );
    assert(budget.status === 201, 'POST /budgets saves monthly category limit');

    const goal = await request(
      'POST',
      '/goals',
      { title: 'Emergency Fund', targetAmount: 10000, currentAmount: 5000 },
      token
    );
    goalId = goal.data.data._id;

    const contribute = await request(
      'PATCH',
      `/goals/${goalId}/contribute`,
      { amount: 5000 },
      token
    );
    assert(
      contribute.data.data.isAchieved === true,
      'Contributing remaining 5,000 automatically marks goal isAchieved = true'
    );

    // 6. Dashboard Analytics & Redis Caching
    console.log('\n6. Testing Dashboard Analytics & Redis Cache HIT/MISS...');
    const dash1 = await request('GET', '/dashboard/summary', null, token);
    const cacheHeader1 = dash1.headers.get('x-cache');
    assert(
      dash1.status === 200 && cacheHeader1 === 'MISS',
      'First GET /dashboard/summary computes fresh data (X-Cache: MISS)'
    );

    const dash2 = await request('GET', '/dashboard/summary', null, token);
    const cacheHeader2 = dash2.headers.get('x-cache');
    assert(
      dash2.status === 200 && cacheHeader2 === 'HIT',
      'Second GET /dashboard/summary serves directly from Redis (X-Cache: HIT)'
    );

    // 7. Delete Transaction Rollback Check
    console.log('\n7. Testing Transaction Deletion Rollback...');
    const delTx = await request('DELETE', `/transactions/${txId}`, null, token);
    assert(
      delTx.status === 200 && delTx.data.meta.updatedAccountBalance === 5000,
      'Deleting transaction restores Cash Wallet balance back to 5,000'
    );

    console.log('\n=== ALL E2E API TESTS PASSED SUCCESSFULLY! ===');
  } catch (error) {
    console.error('\n[FAIL]', error.message);
    process.exit(1);
  }
};

runTests();