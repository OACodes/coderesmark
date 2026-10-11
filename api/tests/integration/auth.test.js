import request from 'supertest';
import app from '../../src/app.js';
import User from '../../src/models/user.model.js';
import Category from '../../src/models/category.model.js';
import { createTestUser, getAuthHeader } from '../helpers/auth.helper.js';

describe('Auth API - /api/v1/auth', () => {
  describe('POST /register', () => {
    it('1. should register a new user successfully and create General category', async () => {
      const userData = {
        username: 'johndoe',
        email: 'john@example.com',
        password: 'SecurePass123!'
      };

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(userData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('User registered successfully!');
      expect(response.body.data).toHaveProperty('accessToken');
      expect(response.body.data.user).toMatchObject({
        username: 'johndoe',
        email: 'john@example.com'
      });

      // Verify General category was created for the user
      const generalCategory = await Category.findOne({
        userId: response.body.data.user._id,
        name: 'General',
        isSystem: false
      });
      expect(generalCategory).not.toBeNull();
      expect(generalCategory.icon).toBe('📁');
      expect(generalCategory.color).toBe('#1A56DB');
    });

    it('2. should reject registration with duplicate email', async () => {
      const userData = {
        username: 'johndoe',
        email: 'john@example.com',
        password: 'SecurePass123!'
      };

      // First registration
      await request(app)
        .post('/api/v1/auth/register')
        .send(userData)
        .expect(201);

      // Second registration with same email
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send({ ...userData, username: 'janedoe' })
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('USER_EXISTS');
    });

    it('3. should reject registration with invalid email format', async () => {
      const userData = {
        username: 'jane',
        email: 'not-an-email',
        password: 'Pass123!'
      };

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(userData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('4. should reject registration with username too short', async () => {
      const userData = {
        username: 'jo',
        email: 'jane@example.com',
        password: 'Pass123!'
      };

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(userData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('5. should reject registration with invalid username characters', async () => {
      const userData = {
        username: 'john@doe',
        email: 'jane@example.com',
        password: 'Pass123!'
      };

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(userData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('6. should reject registration with short password', async () => {
      const userData = {
        username: 'jane',
        email: 'jane@example.com',
        password: '123'
      };

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(userData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('7. should reject registration with missing required fields', async () => {
      const userData = {
        email: 'jane@example.com'
      };

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(userData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /login', () => {
    let testUser;

    beforeEach(async () => {
      testUser = await createTestUser({
        email: 'john@example.com',
        password: 'SecurePass123!'
      });
    });

    it('8. should login successfully with valid credentials', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'john@example.com',
          password: 'SecurePass123!'
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('User logged in successfully!');
      expect(response.body.data).toHaveProperty('accessToken');
      expect(response.body.data.user).toMatchObject({
        email: 'john@example.com'
      });
    });

    it('9. should reject login with wrong password', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'john@example.com',
          password: 'WrongPass123!'
        })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('INVALID_PASSWORD');
    });

    it('10. should reject login with non-existent user', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'unknown@example.com',
          password: 'Pass123!'
        })
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('USER_NOT_FOUND');
    });

    it('11. should reject login with missing email', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          password: 'Pass123!'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('12. should reject login with missing password', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'john@example.com'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });
});