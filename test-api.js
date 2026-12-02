// Simple smoke test for Task 8 endpoints.
// Run the server first: npm start
// Then: node test-api.js

const BASE = process.env.BASE_URL || 'http://localhost:3000';

async function main() {
  // 1. Authenticate as John (USER)
  const loginRes = await fetch(`${BASE}/api/v1/auth/authenticate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'john@mail.com', password: 'password' }),
  });
  const { token } = await loginRes.json();
  console.log(`Login (john): HTTP ${loginRes.status}`);
  console.log(`Token: ${token}\n`);

  // 2. Protected resource with USER token
  const itemsRes = await fetch(`${BASE}/api/v1/items`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  console.log(`GET /api/v1/items (USER token): HTTP ${itemsRes.status}`);
  console.log(JSON.stringify(await itemsRes.json(), null, 2), '\n');

  // 3. Admin-only resource with USER token -> 403
  const adminForbidden = await fetch(`${BASE}/api/v1/items/admin`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  console.log(`GET /api/v1/items/admin (USER token): HTTP ${adminForbidden.status} (expected 403)\n`);

  // 4. Authenticate as admin and access admin-only resource
  const adminLogin = await fetch(`${BASE}/api/v1/auth/authenticate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@mail.com', password: 'admin' }),
  });
  const { token: adminToken } = await adminLogin.json();
  const adminRes = await fetch(`${BASE}/api/v1/items/admin`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  console.log(`Login (admin): HTTP ${adminLogin.status}`);
  console.log(`GET /api/v1/items/admin (ADMIN token): HTTP ${adminRes.status} (expected 200)`);
  console.log(JSON.stringify(await adminRes.json(), null, 2));

  // 5. No token -> 401
  const noToken = await fetch(`${BASE}/api/v1/items`);
  console.log(`\nGET /api/v1/items (no token): HTTP ${noToken.status} (expected 401)`);
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
