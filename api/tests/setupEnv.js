// Use real MongoDB from Docker container instead of MongoDB Memory Server
// This avoids Windows issues with mongodb-memory-server (antivirus, WSL, port conflicts)

export default async function setupEnv() {
  // Use the Docker MongoDB instance running on localhost:27017
  // Database name: coderesmark_test (separate from development coderesmark)
  process.env.MONGO_URI = 'mongodb://localhost:27017/coderesmark_test';

  // No global teardown needed for real MongoDB
  global.__MONGO_SERVER__ = null;
}