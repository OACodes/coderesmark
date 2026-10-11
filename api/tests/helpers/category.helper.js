import Category from '../../src/models/category.model.js';

export async function createTestCategory(userId, overrides = {}) {
  const categoryData = {
    userId,
    name: `Test Category ${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    icon: '📁',
    color: '#1A56DB',
    isSystem: false,
    ...overrides
  };
  return await Category.create(categoryData);
}

export async function getSystemUncategorizedCategory() {
  return await Category.findOne({ isSystem: true, name: 'Uncategorized' });
}

export async function getSystemGeneralCategory() {
  return await Category.findOne({ isSystem: true, name: 'General' });
}