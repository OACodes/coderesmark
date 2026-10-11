import RedisMock from 'ioredis-mock';

// Export a class that can be instantiated with `new Redis()`
class MockRedis extends RedisMock {
  connect() { return Promise.resolve(); }
  disconnect() { return Promise.resolve(); }
  quit() { return Promise.resolve(); }
}

export default MockRedis;
export { MockRedis as Redis };