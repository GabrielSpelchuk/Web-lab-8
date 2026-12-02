const express = require('express');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 3000;

app.use(express.json());

// Same secret and algorithm as in the lecture example (jwt.io screenshot)
const JWT_SECRET = 'a-string-secret-at-least-256-bits-long';
const JWT_ALGORITHM = 'HS384';
const JWT_EXPIRES_IN = '24h';

const users = [
  {
    email: 'john@mail.com',
    password: 'password',
    fullName: 'John Lennon',
    authorities: ['USER'],
  },
  {
    email: 'admin@mail.com',
    password: 'admin',
    fullName: 'Admin User',
    authorities: ['ADMIN', 'MODERATOR', 'USER'],
  },
  {
    email: 'moderator@mail.com',
    password: 'moderator',
    fullName: 'Moderator User',
    authorities: ['MODERATOR', 'USER'],
  },
];

// POST /api/v1/auth/authenticate -> returns JWT
app.post('/api/v1/auth/authenticate', (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = users.find(u => u.email === email && u.password === password);
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign(
    {
      fullName: user.fullName,
      sub: user.email,
      authorities: user.authorities,
    },
    JWT_SECRET,
    { algorithm: JWT_ALGORITHM, expiresIn: JWT_EXPIRES_IN }
  );

  res.json({ token });
});

// JWT verification middleware
const authenticateJwt = (req, res, next) => {
  const header = req.headers['authorization'];
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing Bearer token' });
  }

  try {
    req.auth = jwt.verify(header.slice(7), JWT_SECRET, { algorithms: [JWT_ALGORITHM] });
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

// Protected resource (any authenticated user)
app.get('/api/v1/items', authenticateJwt, (req, res) => {
  res.json({
    message: 'Protected resource accessed',
    user: req.auth,
  });
});

// Protected resource (ADMIN only)
app.get('/api/v1/items/admin', authenticateJwt, (req, res) => {
  if (!req.auth.authorities || !req.auth.authorities.includes('ADMIN')) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  res.json({ message: 'Hello Admin!', user: req.auth });
});

app.get('/', (req, res) => {
  res.json({
    message: 'Task 8 - JWT Authentication',
    endpoints: {
      'POST /api/v1/auth/authenticate': 'Get JWT token (body: {email, password})',
      'GET /api/v1/items': 'Protected (Authorization: Bearer <token>)',
      'GET /api/v1/items/admin': 'ADMIN only',
    },
    users: users.map(u => ({ email: u.email, password: u.password, authorities: u.authorities })),
    jwt: {
      algorithm: JWT_ALGORITHM,
      secretForJwtIo: JWT_SECRET,
      expiresIn: JWT_EXPIRES_IN,
    },
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`JWT algorithm: ${JWT_ALGORITHM}`);
  console.log(`Secret (for jwt.io): ${JWT_SECRET}`);
  users.forEach(u => console.log(`  ${u.email} / ${u.password} (${u.authorities.join(', ')})`));
});
