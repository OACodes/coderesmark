import User from '../../src/models/user.model.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { JWT_ACCESS_SECRET } from '../../src/config/env.js';

export async function createTestUser(overrides = {}) {
  const password = overrides.password || 'TestPass123!';
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  const userData = {
    username: `testuser_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    email: `test_${Date.now()}_${Math.random().toString(36).slice(2, 7)}@example.com`,
    passwordHash,
    ...overrides
  };
  // Remove password if passed in overrides
  delete userData.password;
  return await User.create(userData);
}

export function getAuthToken(user) {
  return jwt.sign(
    { userId: user._id.toString() },
    JWT_ACCESS_SECRET || 'test-secret',
    { expiresIn: '1h' }
  );
}

export function getAuthHeader(user) {
  return { Authorization: `Bearer ${getAuthToken(user)}` };
}