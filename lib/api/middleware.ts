import "server-only";
import { NextResponse } from "next/server";
import Redis from "ioredis";

// Lazy initialize Redis to avoid breaking local dev if REDIS_URL is not configured
let redis: Redis | null = null;
if (process.env.REDIS_URL) {
  try {
    redis = new Redis(process.env.REDIS_URL);
  } catch (err) {
    console.error("Failed to initialize Redis client:", err);
  }
}

// Fallback in-memory store for rate limiting in dev/test environment
const memoryStore = new Map<string, { count: number; resetTime: number }>();

export const ERROR_CODES = {
  UNAUTHENTICATED:          'UNAUTHENTICATED',
  NOT_A_MEMBER:             'NOT_A_MEMBER',
  FORBIDDEN_TENANT:         'FORBIDDEN_TENANT',
  ORDER_NOT_FOUND:          'ORDER_NOT_FOUND',
  TENANT_NOT_FOUND:         'TENANT_NOT_FOUND',
  ITEM_NOT_FOUND:           'ITEM_NOT_FOUND',
  OUT_OF_STOCK:             'OUT_OF_STOCK',
  INVALID_STATUS_TRANSITION:'INVALID_STATUS_TRANSITION',
  ALREADY_SUBSCRIBED:       'ALREADY_SUBSCRIBED',
  INVALID_COUPON:           'INVALID_COUPON',
  RATE_LIMITED:             'RATE_LIMITED',
} as const;

export type ErrorCode = keyof typeof ERROR_CODES;

/**
 * Adds CORS headers to the given NextResponse.
 */
export function withCors(response: NextResponse): NextResponse {
  const allowedOrigin = process.env.NODE_ENV === "production"
    ? (process.env.APP_MEALIEZ_URL || "https://app.mealiez.in")
    : "*";

  response.headers.set("Access-Control-Allow-Origin", allowedOrigin);
  response.headers.set("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
  response.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
  response.headers.set("Access-Control-Max-Age", "86400");

  return response;
}

/**
 * Returns a 200 response with correct CORS preflight headers.
 */
export function corsPreflightResponse(): NextResponse {
  const response = new NextResponse(null, { status: 200 });
  return withCors(response);
}

/**
 * Standard error response wrapper.
 */
export function apiError(
  code: ErrorCode | string,
  message: string,
  status: number
): NextResponse {
  // Security precaution: Do not leak secrets in error messages
  const sanitizedMessage = message.includes("secret") || message.includes("key") || message.includes("sk_")
    ? "An internal error occurred. Please contact support."
    : message;

  const response = NextResponse.json(
    {
      error: {
        code,
        message: sanitizedMessage,
      },
    },
    { status }
  );
  return withCors(response);
}

/**
 * Standard paginated response wrapper.
 */
export function paginatedResponse<T>(
  data: T[],
  page: number,
  page_size: number,
  total: number
): NextResponse {
  const response = NextResponse.json({
    data,
    page,
    page_size,
    total,
  });
  return withCors(response);
}

/**
 * Shared rate limiting implementation.
 * NFR-SEC-8 / SRS §8.6
 */
export async function rateLimit(
  identifier: string,
  isAuthed: boolean
): Promise<{ success: boolean; limit: number; remaining: number; reset: number }> {
  const limit = isAuthed ? 120 : 60;
  const windowMs = 60 * 1000; // 1 minute
  const key = `ratelimit:${identifier}`;

  if (redis) {
    try {
      const current = await redis.get(key);
      if (current === null) {
        await redis.set(key, 1, "PX", windowMs);
        return {
          success: true,
          limit,
          remaining: limit - 1,
          reset: Date.now() + windowMs,
        };
      }

      const count = parseInt(current, 10);
      if (count >= limit) {
        const ttl = await redis.ttl(key);
        return {
          success: false,
          limit,
          remaining: 0,
          reset: Date.now() + (ttl > 0 ? ttl * 1000 : windowMs),
        };
      }

      await redis.incr(key);
      const ttl = await redis.ttl(key);
      return {
        success: true,
        limit,
        remaining: limit - (count + 1),
        reset: Date.now() + (ttl > 0 ? ttl * 1000 : windowMs),
      };
    } catch (err) {
      console.error("Redis rate limiting error, falling back to memory:", err);
    }
  }

  // Memory fallback
  const now = Date.now();
  const record = memoryStore.get(key);

  if (!record || now > record.resetTime) {
    memoryStore.set(key, { count: 1, resetTime: now + windowMs });
    return {
      success: true,
      limit,
      remaining: limit - 1,
      reset: now + windowMs,
    };
  }

  if (record.count >= limit) {
    return {
      success: false,
      limit,
      remaining: 0,
      reset: record.resetTime,
    };
  }

  record.count += 1;
  return {
    success: true,
    limit,
    remaining: limit - record.count,
    reset: record.resetTime,
  };
}
