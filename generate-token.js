const jwt = require('jsonwebtoken');

const JWT_SECRET = 'a-string-secret-at-least-256-bits-long';
const JWT_ALGORITHM = 'HS384';

const payload = {
  fullName: 'John Lennon',
  sub: 'john@mail.com',
  authorities: ['USER'],
};

const token = jwt.sign(payload, JWT_SECRET, {
  algorithm: JWT_ALGORITHM,
  expiresIn: '24h',
});

console.log('JWT token:');
console.log(token);
console.log('\nHeader:');
console.log(JSON.stringify(jwt.decode(token, { complete: true }).header, null, 2));
console.log('\nPayload (paste the token into https://jwt.io):');
console.log(JSON.stringify(jwt.decode(token), null, 2));
console.log('\nSecret for jwt.io signature verification:');
console.log(JWT_SECRET);
