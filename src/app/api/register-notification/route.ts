import { NextRequest, NextResponse } from "next/server";
import { Redis } from "@upstash/redis";

// Initialize Redis client
// These environment variables must be set in your deployment/local .env
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || "",
  token: process.env.UPSTASH_REDIS_REST_TOKEN || "",
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { senderPhone, receiverPhone, destination } = body;

    if (!destination) {
      return NextResponse.json({ error: "Destination is required" }, { status: 400 });
    }

    // Generate a unique 64-bit MEMO_ID (max 18446744073709551615)
    // For simplicity, we'll use a random large integer
    const memoId = Math.floor(Math.random() * 1000000000000);

    // Store in Redis with a 24-hour expiration
    await redis.set(
      `memo:${memoId}`,
      JSON.stringify({
        senderPhone,
        receiverPhone,
        destination,
        status: "pending",
        createdAt: new Date().toISOString(),
      }),
      { ex: 86400 } // 24 hours
    );

    return NextResponse.json({ memoId });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
