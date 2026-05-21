/*
 * Storage for SafeLink check-ins.
 * On Vercel it uses Upstash Redis (persistent across serverless invocations).
 * If Redis env vars are missing it falls back to in-memory storage -- fine for
 * local testing, but NOT persistent on serverless, so set up Redis for hosting.
 */

let redis = null;
try {
  const { Redis } = require('@upstash/redis');
  const url   = process.env.KV_REST_API_URL   || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) redis = new Redis({ url, token });
} catch (e) {
  console.warn('@upstash/redis not loaded:', e.message);
}

const mem = {};                        // in-memory fallback
const TTL_SECONDS = 7 * 24 * 60 * 60;  // check-ins auto-expire after 7 days

const hasRedis = !!redis;

async function getCheckin(id) {
  if (redis) return await redis.get('checkin:' + id);
  return mem[id] || null;
}

async function saveCheckin(id, data) {
  if (redis) {
    await redis.set('checkin:' + id, data, { ex: TTL_SECONDS });
    await redis.sadd('checkins:index', id);
  } else {
    mem[id] = data;
  }
}

async function listCheckins() {
  if (redis) {
    const ids = await redis.smembers('checkins:index');
    if (!ids || !ids.length) return [];
    const vals = await redis.mget(...ids.map(function (i) { return 'checkin:' + i; }));
    return vals.filter(Boolean);
  }
  return Object.values(mem);
}

module.exports = { getCheckin, saveCheckin, listCheckins, hasRedis };
