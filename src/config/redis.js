import { createClient } from "redis";

const redisUrl = process.env.REDIS_URL;

export const redis = redisUrl
  ? createClient({ url: redisUrl })
  : null;

if (redis) {
  redis.on("error", (err) => {
    console.error("Redis client error:", err.message);
  });
}

export async function connectRedis() {
  if (!redis) {
    console.warn("REDIS_URL not set; running without Redis cache.");
    return;
  }

  if (!redis.isOpen) {
    await redis.connect();
  }
}