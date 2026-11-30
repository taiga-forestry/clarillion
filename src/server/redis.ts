import { Redis } from "@upstash/redis";

let client: Redis | undefined;

export function getRedis(): Redis {
  if (!client) client = Redis.fromEnv();
  return client;
}
