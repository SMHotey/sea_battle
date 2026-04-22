class RedisStub {
  private store = new Map<string, { value: string; expires: number }>();
  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    const expires = ttlSeconds ? Date.now() + ttlSeconds * 1000 : 0;
    this.store.set(key, { value, expires });
  }
  async get(key: string): Promise<string | null> {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (entry.expires && entry.expires < Date.now()) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }
  async del(key: string): Promise<void> {
    this.store.delete(key);
  }
}
export const redisStub = new RedisStub();