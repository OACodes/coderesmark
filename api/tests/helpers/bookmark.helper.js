import Bookmark from '../../src/models/bookmark.model.js';
import { hashUrl } from '../../src/utils/hashUrl.js';

export async function createTestBookmark(userId, categoryId, overrides = {}) {
  const url = `https://example.com/${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const urlHash = hashUrl(userId, url);

  const bookmarkData = {
    userId,
    url,
    urlHash,
    title: 'Test Bookmark',
    category: categoryId,
    tags: ['test'],
    ...overrides
  };
  return await Bookmark.create(bookmarkData);
}

export async function createTestBookmarkWithUrl(userId, categoryId, url, overrides = {}) {
  const urlHash = hashUrl(userId, url);
  const bookmarkData = {
    userId,
    url,
    urlHash,
    title: 'Test Bookmark',
    category: categoryId,
    tags: ['test'],
    ...overrides
  };
  return await Bookmark.create(bookmarkData);
}