import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import Category from '../../src/models/category.model.js';
import { createTestUser, getAuthHeader } from '../helpers/auth.helper.js';
import { createTestCategory, getSystemUncategorizedCategory, getSystemGeneralCategory } from '../helpers/category.helper.js';

describe('Categories API - /api/v1/category', () => {
  let authHeader, testUser, otherUser, otherUserCategory;

  beforeEach(async () => {
    testUser = await createTestUser();
    authHeader = getAuthHeader(testUser);

    otherUser = await createTestUser({ email: 'other@example.com' });
    otherUserCategory = await createTestCategory(otherUser._id, { name: 'Other User Category' });
  });

  describe('GET /', () => {
    it('1. should return all user categories including system General category', async () => {
      const response = await request(app)
        .get('/api/v1/category/')
        .set(authHeader)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThanOrEqual(1);

      // Should include system General category
      const generalCategory = response.body.data.find(c => c.name === 'General');
      expect(generalCategory).toBeDefined();
      expect(generalCategory.isSystem).toBe(true);
    });

    it('2. should return both system General and Uncategorized categories for new user', async () => {
      const newUser = await createTestUser({ email: 'newuser@example.com' });
      const newAuthHeader = getAuthHeader(newUser);

      const response = await request(app)
        .get('/api/v1/category/')
        .set(newAuthHeader)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
      // Should include both system categories
      const generalCategory = response.body.data.find(c => c.name === 'General');
      expect(generalCategory).toBeDefined();
      expect(generalCategory.isSystem).toBe(true);
      const uncategorizedCategory = response.body.data.find(c => c.name === 'Uncategorized');
      expect(uncategorizedCategory).toBeDefined();
      expect(uncategorizedCategory.isSystem).toBe(true);
    });

    it('3. should return 401 without authorization token', async () => {
      const response = await request(app)
        .get('/api/v1/category/')
        .expect(401);

      expect(response.body.message).toBe('Unauthorized by token');
    });

    it('4. should return 401 with invalid token', async () => {
      const response = await request(app)
        .get('/api/v1/category/')
        .set('Authorization', 'Bearer invalid.token.here')
        .expect(401);

      expect(response.body.message).toBe('Unauthorized');
    });
  });

  describe('GET /details/:id', () => {
    let testCategory;

    beforeEach(async () => {
      testCategory = await createTestCategory(testUser._id);
    });

    it('5. should return single category owned by user', async () => {
      const response = await request(app)
        .get(`/api/v1/category/details/${testCategory._id}`)
        .set(authHeader)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        _id: testCategory._id.toString(),
        name: testCategory.name,
        icon: testCategory.icon,
        color: testCategory.color,
        isSystem: false
      });
    });

    it('6. should return 404 for non-existent category', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .get(`/api/v1/category/details/${fakeId}`)
        .set(authHeader)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('CATEGORY_NOT_FOUND');
    });

    it('7. should return 400 for invalid ObjectId format', async () => {
      const response = await request(app)
        .get('/api/v1/category/details/invalid-id')
        .set(authHeader)
        .expect(400); // Mongoose CastError returns 400

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('INVALID_ID');
    });

    it('8. should return 403 when accessing another user\'s category', async () => {
      const response = await request(app)
        .get(`/api/v1/category/details/${otherUserCategory._id}`)
        .set(authHeader)
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('UNAUTHORIZED_OWNER');
    });

    it('9. should return 401 without authorization token', async () => {
      const response = await request(app)
        .get(`/api/v1/category/details/${testCategory._id}`)
        .expect(401);

      expect(response.body.message).toBe('Unauthorized by token');
    });
  });

  describe('POST /', () => {
    it('10. should create category with minimal required fields', async () => {
      const response = await request(app)
        .post('/api/v1/category/')
        .set(authHeader)
        .send({ name: 'Work' })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        name: 'Work',
        icon: '📁',
        color: '#1A56DB',
        isSystem: false
      });
      expect(response.body.data.userId).toBe(testUser._id.toString());
    });

    it('11. should create category with all fields provided', async () => {
      const response = await request(app)
        .post('/api/v1/category/')
        .set(authHeader)
        .send({ name: 'Personal', icon: '🏠', color: '#FF5733' })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        name: 'Personal',
        icon: '🏠',
        color: '#FF5733',
        isSystem: false
      });
    });

    it('12. should reject creation with missing name', async () => {
      const response = await request(app)
        .post('/api/v1/category/')
        .set(authHeader)
        .send({ icon: '📁' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Category name is required');
    });

    it('13. should reject creation with name exceeding 50 characters', async () => {
      const response = await request(app)
        .post('/api/v1/category/')
        .set(authHeader)
        .send({ name: 'A'.repeat(51) })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Category name cannot exceed 50 characters');
    });

    it('14. should reject creation with invalid color format', async () => {
      const response = await request(app)
        .post('/api/v1/category/')
        .set(authHeader)
        .send({ name: 'Test', color: 'red' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('valid hex format');
    });

    it('15. should reject creation with non-string color', async () => {
      const response = await request(app)
        .post('/api/v1/category/')
        .set(authHeader)
        .send({ name: 'Test', color: 123 })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Category color must be a string');
    });

    it('16. should reject creation with non-string icon', async () => {
      const response = await request(app)
        .post('/api/v1/category/')
        .set(authHeader)
        .send({ name: 'Test', icon: 123 })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Category icon must be a string');
    });

    it('17. should return 401 without authorization token', async () => {
      const response = await request(app)
        .post('/api/v1/category/')
        .send({ name: 'Test' })
        .expect(401);

      expect(response.body.message).toBe('Unauthorized by token');
    });
  });

  describe('PATCH /:id', () => {
    let testCategory;

    beforeEach(async () => {
      testCategory = await createTestCategory(testUser._id);
    });

    it('18. should update category name', async () => {
      const response = await request(app)
        .patch(`/api/v1/category/${testCategory._id}`)
        .set(authHeader)
        .send({ name: 'Updated Name' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('Updated Name');
    });

    it('19. should update all fields (name, icon, color)', async () => {
      const response = await request(app)
        .patch(`/api/v1/category/${testCategory._id}`)
        .set(authHeader)
        .send({ name: 'New', icon: '⭐', color: '#00FF00' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('New');
      expect(response.body.data.icon).toBe('⭐');
      expect(response.body.data.color).toBe('#00FF00');
    });

    it('20. should return 404 for non-existent category', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .patch(`/api/v1/category/${fakeId}`)
        .set(authHeader)
        .send({ name: 'Updated' })
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('CATEGORY_NOT_FOUND');
    });

    it('21. should return 403 when updating another user\'s category', async () => {
      const response = await request(app)
        .patch(`/api/v1/category/${otherUserCategory._id}`)
        .set(authHeader)
        .send({ name: 'Hacked' })
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('UNAUTHORIZED_OWNER');
    });

    it('22. should reject update with name exceeding 50 characters', async () => {
      const response = await request(app)
        .patch(`/api/v1/category/${testCategory._id}`)
        .set(authHeader)
        .send({ name: 'A'.repeat(51) })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Category name cannot exceed 50 characters');
    });

    it('23. should reject update with invalid color format', async () => {
      const response = await request(app)
        .patch(`/api/v1/category/${testCategory._id}`)
        .set(authHeader)
        .send({ color: 'not-hex' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('valid hex format');
    });

    it('24. should return 401 without authorization token', async () => {
      const response = await request(app)
        .patch(`/api/v1/category/${testCategory._id}`)
        .send({ name: 'Updated' })
        .expect(401);

      expect(response.body.message).toBe('Unauthorized by token');
    });
  });

  describe('DELETE /:id', () => {
    let testCategory, generalCategory, uncategorizedCategory;

    beforeEach(async () => {
      testCategory = await createTestCategory(testUser._id);
      generalCategory = await getSystemGeneralCategory();
      uncategorizedCategory = await getSystemUncategorizedCategory();
    });

    it('25. should delete user-created category', async () => {
      const response = await request(app)
        .delete(`/api/v1/category/${testCategory._id}`)
        .set(authHeader)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Category has been deleted!');

      // Verify deletion from database
      const deleted = await Category.findById(testCategory._id);
      expect(deleted).toBeNull();
    });

    it('26. should reject deletion of system General category', async () => {
      const response = await request(app)
        .delete(`/api/v1/category/${generalCategory._id}`)
        .set(authHeader)
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('SYSTEM_CATEGORY_IMMUTABLE');
    });

    it('27. should reject deletion of system Uncategorized category', async () => {
      const response = await request(app)
        .delete(`/api/v1/category/${uncategorizedCategory._id}`)
        .set(authHeader)
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('SYSTEM_CATEGORY_IMMUTABLE');
    });

    it('28. should return 404 for non-existent category', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .delete(`/api/v1/category/${fakeId}`)
        .set(authHeader)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('CATEGORY_NOT_FOUND');
    });

    it('29. should return 403 when deleting another user\'s category', async () => {
      const response = await request(app)
        .delete(`/api/v1/category/${otherUserCategory._id}`)
        .set(authHeader)
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('UNAUTHORIZED_OWNER');
    });

    it('30. should return 401 without authorization token', async () => {
      const response = await request(app)
        .delete(`/api/v1/category/${testCategory._id}`)
        .expect(401);

      expect(response.body.message).toBe('Unauthorized by token');
    });
  });
});