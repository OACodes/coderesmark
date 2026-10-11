import mongoose from 'mongoose';
import app, { initializeDatabase } from '../src/app.js';
import { resetConnection } from '../src/config/db.js';
import Category from '../src/models/category.model.js';

const seedSystemCategories = async () => {
  const uncategorizedExists = await Category.findOne({ isSystem: true, name: 'Uncategorized' });
  const generalExists = await Category.findOne({ isSystem: true, name: 'General' });

  if (!uncategorizedExists) {
    await Category.create({
      name: 'Uncategorized',
      icon: '📁',
      color: '#1A56DB',
      isSystem: true,
    });
  }

  if (!generalExists) {
    await Category.create({
      name: 'General',
      icon: '📂',
      color: '#059669',
      isSystem: true,
    });
  }
};

beforeAll(async () => {
  const uri = process.env.MONGO_URI;
  console.log('[TEST SETUP] Connecting to MongoDB:', uri);
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 30000,
    socketTimeoutMS: 60000,
    bufferTimeoutMS: 30000,
    maxPoolSize: 5,
  });
  console.log('[TEST SETUP] MongoDB connected successfully');
  // Reset the connection state so initializeDatabase will connect
  resetConnection();
  await initializeDatabase();
  console.log('[TEST SETUP] Database initialized');
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
  // Re-seed system categories after cleanup
  await seedSystemCategories();
});

afterAll(async () => {
  console.log('[TEST TEARDOWN] Disconnecting MongoDB');
  await mongoose.disconnect();
});