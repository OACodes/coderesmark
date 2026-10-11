import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import Bookmark from '../../src/models/bookmark.model.js';
import Category from '../../src/models/category.model.js';
import { createTestUser, getAuthHeader } from '../helpers/auth.helper.js';
import { createTestCategory, getSystemUncategorizedCategory } from '../helpers/category.helper.js';
import { createTestBookmark, createTestBookmarkWithUrl } from '../helpers/bookmark.helper.js';
import { normalizeUrl } from '../../src/utils/normalizeUrl.js';
import { hashUrl } from '../../src/utils/hashUrl.js';

describe('Bookmarks API - /api/v1/bookmarks', () => {
  let authHeader, testUser, otherUser, testCategory, otherUserCategory, uncategorizedCategory;

  beforeEach(async () => {
    testUser = await createTestUser();
    authHeader = getAuthHeader(testUser);

    otherUser = await createTestUser({ email: 'other@example.com' });
    testCategory = await createTestCategory(testUser._id);
    otherUserCategory = await createTestCategory(otherUser._id, { name: 'Other Category' });
    uncategorizedCategory = await getSystemUncategorizedCategory();
  });

  describe('GET /', () => {
    it('1. should return user bookmarks newest first', async () => {
      // Create bookmarks with slight delays to ensure different timestamps
      await createTestBookmark(testUser._id, testCategory._id, { title: 'First' });
      await new Promise(r => setTimeout(r, 10));
      await createTestBookmark(testUser._id, testCategory._id, { title: 'Second' });
      await new Promise(r => setTimeout(r, 10));
      await createTestBookmark(testUser._id, testCategory._id, { title: 'Third' });

      const response = await request(app)
        .get('/api/v1/bookmarks/')
        .set(authHeader)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(3);
      // Newest first
      expect(response.body.data[0].title).toBe('Third');
      expect(response.body.data[1].title).toBe('Second');
      expect(response.body.data[2].title).toBe('First');
    });

    it('2. should return empty array for user with no bookmarks', async () => {
      const newUser = await createTestUser({ email: 'newbookmarkuser@example.com' });
      const newAuthHeader = getAuthHeader(newUser);

      const response = await request(app)
        .get('/api/v1/bookmarks/')
        .set(newAuthHeader)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(0);
    });

    it('3. should limit results to 100 bookmarks', async () => {
      // Create 105 bookmarks
      for (let i = 0; i < 105; i++) {
        await createTestBookmark(testUser._id, testCategory._id, { title: `Bookmark ${i}` });
      }

      const response = await request(app)
        .get('/api/v1/bookmarks/')
        .set(authHeader)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(100);
    });

    it('4. should order bookmarks by createdAt descending', async () => {
      await createTestBookmark(testUser._id, testCategory._id, { title: 'Oldest' });
      await new Promise(r => setTimeout(r, 10));
      await createTestBookmark(testUser._id, testCategory._id, { title: 'Middle' });
      await new Promise(r => setTimeout(r, 10));
      await createTestBookmark(testUser._id, testCategory._id, { title: 'Newest' });

      const response = await request(app)
        .get('/api/v1/bookmarks/')
        .set(authHeader)
        .expect(200);

      expect(response.body.data[0].title).toBe('Newest');
      expect(response.body.data[1].title).toBe('Middle');
      expect(response.body.data[2].title).toBe('Oldest');
    });

    it('5. should return 401 without authorization token', async () => {
      const response = await request(app)
        .get('/api/v1/bookmarks/')
        .expect(401);

      expect(response.body.message).toBe('Unauthorized by token');
    });
  });

  describe('POST /', () => {
    it('6. should create bookmark with minimal required url', async () => {
      const response = await request(app)
        .post('/api/v1/bookmarks/')
        .set(authHeader)
        .send({ url: 'https://example.com' })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.url).toBe('https://example.com/');
      expect(response.body.data.title).toBeUndefined();
      expect(response.body.data.category.toString()).toBe(uncategorizedCategory._id.toString());
      expect(response.body.data.tags).toEqual([]);
      expect(response.body.data).toHaveProperty('urlHash');
    });

    it('7. should create bookmark with all optional fields', async () => {
      const response = await request(app)
        .post('/api/v1/bookmarks/')
        .set(authHeader)
        .send({
          url: 'https://example.com',
          title: 'Example',
          favicon: 'https://example.com/favicon.ico',
          tags: ['tag1', 'tag2'],
          category: testCategory._id.toString()
        })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('Example');
      expect(response.body.data.favicon).toBe('https://example.com/favicon.ico');
      expect(response.body.data.tags).toEqual(['tag1', 'tag2']);
      expect(response.body.data.category.toString()).toBe(testCategory._id.toString());
    });

    it('8. should normalize URL (lowercase, remove trailing slash)', async () => {
      const response = await request(app)
        .post('/api/v1/bookmarks/')
        .set(authHeader)
        .send({ url: 'HTTPS://EXAMPLE.COM/PATH/' })
        .expect(201);

      expect(response.body.data.url).toBe('https://example.com/path');
    });

    it('9. should return 409 for duplicate URL per user', async () => {
      // First creation
      await request(app)
        .post('/api/v1/bookmarks/')
        .set(authHeader)
        .send({ url: 'https://example.com' })
        .expect(201);

      // Second creation with same URL
      const response = await request(app)
        .post('/api/v1/bookmarks/')
        .set(authHeader)
        .send({ url: 'https://example.com' })
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('BOOKMARK_DUPLICATE');
    });

    it('10. should reject missing required url', async () => {
      const response = await request(app)
        .post('/api/v1/bookmarks/')
        .set(authHeader)
        .send({ title: 'No URL' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('URL_REQUIRED');
    });

    it('11. should reject non-string url', async () => {
      const response = await request(app)
        .post('/api/v1/bookmarks/')
        .set(authHeader)
        .send({ url: 123 })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('URL_INVALID_TYPE');
    });

    it('12. should reject url exceeding 2048 characters', async () => {
      const longUrl = 'https://example.com/' + 'a'.repeat(2040);
      const response = await request(app)
        .post('/api/v1/bookmarks/')
        .set(authHeader)
        .send({ url: longUrl })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('URL_CHARACTER_LENGTH_EXCEEDED');
    });

    it('13. should reject non-http(s) URL scheme', async () => {
      const response = await request(app)
        .post('/api/v1/bookmarks/')
        .set(authHeader)
        .send({ url: 'ftp://example.com' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(['URL_UNSUPPORTED_SCHEME', 'URL_BLOCKED_SCHEME']).toContain(response.body.code);
    });

    it('14. should reject malformed URL', async () => {
      const response = await request(app)
        .post('/api/v1/bookmarks/')
        .set(authHeader)
        .send({ url: 'not-a-url' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('URL_INVALID');
    });

    it('15. should reject title exceeding 200 characters', async () => {
      const response = await request(app)
        .post('/api/v1/bookmarks/')
        .set(authHeader)
        .send({ url: 'https://ex.com', title: 'A'.repeat(201) })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('TITLE_CHARACTER_LENGTH_EXCEEDED');
    });

    it('16. should reject favicon exceeding 2048 characters', async () => {
      const longFavicon = 'https://ex.com/' + 'a'.repeat(2040);
      const response = await request(app)
        .post('/api/v1/bookmarks/')
        .set(authHeader)
        .send({ url: 'https://ex.com', favicon: longFavicon })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('FAVICON_CHARACTER_LENGTH_EXCEEDED');
    });

    it('17. should reject non-array tags', async () => {
      const response = await request(app)
        .post('/api/v1/bookmarks/')
        .set(authHeader)
        .send({ url: 'https://ex.com', tags: 'not-array' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('TAGS_INVALID_TYPE');
    });

    it('18. should reject more than 20 tags', async () => {
      const response = await request(app)
        .post('/api/v1/bookmarks/')
        .set(authHeader)
        .send({ url: 'https://ex.com', tags: Array(21).fill('tag') })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('TAGS_LIMIT_EXCEEDED');
    });

    it('19. should reject tag exceeding 200 characters', async () => {
      const response = await request(app)
        .post('/api/v1/bookmarks/')
        .set(authHeader)
        .send({ url: 'https://ex.com', tags: ['A'.repeat(201)] })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('TAG_CHARACTER_LENGTH_EXCEEDED');
    });

    it('20. should reject non-string tag in array', async () => {
      const response = await request(app)
        .post('/api/v1/bookmarks/')
        .set(authHeader)
        .send({ url: 'https://ex.com', tags: ['valid', 123] })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('TAG_INVALID_TYPE');
    });

    it('21. should reject invalid category ObjectId format', async () => {
      const response = await request(app)
        .post('/api/v1/bookmarks/')
        .set(authHeader)
        .send({ url: 'https://ex.com', category: 'invalid-id' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('CATEGORY_INVALID');
    });

    it('22. should reject non-existent category', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .post('/api/v1/bookmarks/')
        .set(authHeader)
        .send({ url: 'https://ex.com', category: fakeId.toString() })
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('CATEGORY_NOT_FOUND');
    });

    it('23. should reject category owned by another user', async () => {
      const response = await request(app)
        .post('/api/v1/bookmarks/')
        .set(authHeader)
        .send({ url: 'https://ex.com', category: otherUserCategory._id.toString() })
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('CATEGORY_UNAUTHORIZED');
    });

    it('24. should default to Uncategorized when no category provided', async () => {
      const response = await request(app)
        .post('/api/v1/bookmarks/')
        .set(authHeader)
        .send({ url: 'https://ex.com' })
        .expect(201);

      expect(response.body.data.category.toString()).toBe(uncategorizedCategory._id.toString());
    });

    it('25. should assign to Uncategorized when category is explicitly null', async () => {
      const response = await request(app)
        .post('/api/v1/bookmarks/')
        .set(authHeader)
        .send({ url: 'https://ex.com', category: null })
        .expect(201);

      expect(response.body.data.category.toString()).toBe(uncategorizedCategory._id.toString());
    });

    it('26. should return 401 without authorization token', async () => {
      const response = await request(app)
        .post('/api/v1/bookmarks/')
        .send({ url: 'https://ex.com' })
        .expect(401);

      expect(response.body.message).toBe('Unauthorized by token');
    });
  });

  describe('GET /search', () => {
    beforeEach(async () => {
      await createTestBookmark(testUser._id, testCategory._id, { title: 'React Guide' });
      await createTestBookmark(testUser._id, testCategory._id, { title: 'Vue Guide' });
      await createTestBookmark(testUser._id, testCategory._id, { title: 'Angular Tutorial' });
    });

    it('27. should return matching bookmarks by relevance', async () => {
      const response = await request(app)
        .get('/api/v1/bookmarks/search')
        .set(authHeader)
        .query({ q: 'React' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
      expect(response.body.data[0].title).toContain('React');
    });

    it('28. should reject missing or empty query parameter', async () => {
      const response = await request(app)
        .get('/api/v1/bookmarks/search')
        .set(authHeader)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('QUERY_REQUIRED');
    });

    it('29. should reject query exceeding 200 characters', async () => {
      const response = await request(app)
        .get('/api/v1/bookmarks/search')
        .set(authHeader)
        .query({ q: 'A'.repeat(201) })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('QUERY_CHARACTER_LENGTH_EXCEEDED');
    });

    it('30. should return empty array for no matches', async () => {
      const response = await request(app)
        .get('/api/v1/bookmarks/search')
        .set(authHeader)
        .query({ q: 'nonexistentterm' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(0);
    });

    it('31. should limit search results to 50', async () => {
      // Create 60 bookmarks matching the search
      for (let i = 0; i < 60; i++) {
        await createTestBookmark(testUser._id, testCategory._id, { title: `React Book ${i}` });
      }

      const response = await request(app)
        .get('/api/v1/bookmarks/search')
        .set(authHeader)
        .query({ q: 'React' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(50);
    });

    it('32. should return 401 without authorization token', async () => {
      const response = await request(app)
        .get('/api/v1/bookmarks/search')
        .query({ q: 'test' })
        .expect(401);

      expect(response.body.message).toBe('Unauthorized by token');
    });
  });

  describe('PATCH /:id', () => {
    let testBookmark;

    beforeEach(async () => {
      testBookmark = await createTestBookmark(testUser._id, testCategory._id);
    });

    it('33. should update bookmark title', async () => {
      const response = await request(app)
        .patch(`/api/v1/bookmarks/${testBookmark._id}`)
        .set(authHeader)
        .send({ title: 'New Title' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('New Title');
    });

    it('34. should update bookmark tags', async () => {
      const response = await request(app)
        .patch(`/api/v1/bookmarks/${testBookmark._id}`)
        .set(authHeader)
        .send({ tags: ['new', 'tags'] })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.tags).toEqual(['new', 'tags']);
    });

    it('35. should update bookmark category to valid user category', async () => {
      const response = await request(app)
        .patch(`/api/v1/bookmarks/${testBookmark._id}`)
        .set(authHeader)
        .send({ category: testCategory._id.toString() })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.category.toString()).toBe(testCategory._id.toString());
    });

    it('36. should clear category (set to null) and fallback to Uncategorized', async () => {
      const response = await request(app)
        .patch(`/api/v1/bookmarks/${testBookmark._id}`)
        .set(authHeader)
        .send({ category: null })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.category.toString()).toBe(uncategorizedCategory._id.toString());
    });

    it('37. should update bookmark favicon', async () => {
      const response = await request(app)
        .patch(`/api/v1/bookmarks/${testBookmark._id}`)
        .set(authHeader)
        .send({ favicon: 'https://new.com/icon.ico' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.favicon).toBe('https://new.com/icon.ico');
    });

    it('38. should update multiple whitelisted fields at once', async () => {
      const response = await request(app)
        .patch(`/api/v1/bookmarks/${testBookmark._id}`)
        .set(authHeader)
        .send({ title: 'New', tags: ['a'], category: testCategory._id.toString() })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('New');
      expect(response.body.data.tags).toEqual(['a']);
      expect(response.body.data.category.toString()).toBe(testCategory._id.toString());
    });

    it('39. should return 404 for non-existent bookmark', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .patch(`/api/v1/bookmarks/${fakeId}`)
        .set(authHeader)
        .send({ title: 'Updated' })
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('BOOKMARK_NOT_FOUND');
    });

    it('40. should return 400 for invalid ObjectId format', async () => {
      const response = await request(app)
        .patch('/api/v1/bookmarks/invalid-id')
        .set(authHeader)
        .send({ title: 'Updated' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('BOOKMARK_ID_INVALID');
    });

    it('41. should return 403 when updating another user\'s bookmark', async () => {
      const otherBookmark = await createTestBookmark(otherUser._id, otherUserCategory._id);

      const response = await request(app)
        .patch(`/api/v1/bookmarks/${otherBookmark._id}`)
        .set(authHeader)
        .send({ title: 'Hacked' })
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('BOOKMARK_UNAUTHORIZED');
    });

    it('42. should reject updating url field', async () => {
      const response = await request(app)
        .patch(`/api/v1/bookmarks/${testBookmark._id}`)
        .set(authHeader)
        .send({ url: 'https://new.com' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('FIELD_NOT_UPDATEABLE');
    });

    it('43. should reject updating userId field', async () => {
      const response = await request(app)
        .patch(`/api/v1/bookmarks/${testBookmark._id}`)
        .set(authHeader)
        .send({ userId: otherUser._id.toString() })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('FIELD_NOT_UPDATEABLE');
    });

    it('44. should reject updating urlHash field', async () => {
      const response = await request(app)
        .patch(`/api/v1/bookmarks/${testBookmark._id}`)
        .set(authHeader)
        .send({ urlHash: 'newhash' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('FIELD_NOT_UPDATEABLE');
    });

    it('45. should reject updating status field', async () => {
      const response = await request(app)
        .patch(`/api/v1/bookmarks/${testBookmark._id}`)
        .set(authHeader)
        .send({ status: 'classified' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('FIELD_NOT_UPDATEABLE');
    });

    it('46. should reject non-existent category', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .patch(`/api/v1/bookmarks/${testBookmark._id}`)
        .set(authHeader)
        .send({ category: fakeId.toString() })
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('CATEGORY_NOT_FOUND');
    });

    it('47. should reject category owned by another user', async () => {
      const response = await request(app)
        .patch(`/api/v1/bookmarks/${testBookmark._id}`)
        .set(authHeader)
        .send({ category: otherUserCategory._id.toString() })
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('CATEGORY_UNAUTHORIZED');
    });

    it('48. should reject invalid updates object (array)', async () => {
      const response = await request(app)
        .patch(`/api/v1/bookmarks/${testBookmark._id}`)
        .set(authHeader)
        .send([])
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('INVALID_UPDATES');
    });

    it('49. should return 401 without authorization token', async () => {
      const response = await request(app)
        .patch(`/api/v1/bookmarks/${testBookmark._id}`)
        .send({ title: 'Updated' })
        .expect(401);

      expect(response.body.message).toBe('Unauthorized by token');
    });
  });

  describe('DELETE /:id', () => {
    let testBookmark;

    beforeEach(async () => {
      testBookmark = await createTestBookmark(testUser._id, testCategory._id);
    });

    it('50. should delete own bookmark', async () => {
      const response = await request(app)
        .delete(`/api/v1/bookmarks/${testBookmark._id}`)
        .set(authHeader)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Bookmark deleted');

      // Verify deletion from database
      const deleted = await Bookmark.findById(testBookmark._id);
      expect(deleted).toBeNull();
    });

    it('51. should return 404 for non-existent bookmark', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .delete(`/api/v1/bookmarks/${fakeId}`)
        .set(authHeader)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('BOOKMARK_NOT_FOUND');
    });

    it('52. should return 400 for invalid ObjectId format', async () => {
      const response = await request(app)
        .delete('/api/v1/bookmarks/invalid-id')
        .set(authHeader)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('BOOKMARK_ID_INVALID');
    });

    it('53. should return 404 (not 403) when deleting another user\'s bookmark', async () => {
      const otherBookmark = await createTestBookmark(otherUser._id, otherUserCategory._id);

      const response = await request(app)
        .delete(`/api/v1/bookmarks/${otherBookmark._id}`)
        .set(authHeader)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('BOOKMARK_NOT_FOUND');
    });

    it('54. should return 401 without authorization token', async () => {
      const response = await request(app)
        .delete(`/api/v1/bookmarks/${testBookmark._id}`)
        .expect(401);

      expect(response.body.message).toBe('Unauthorized by token');
    });
  });
});