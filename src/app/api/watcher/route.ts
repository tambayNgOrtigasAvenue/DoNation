import { NextRequest, NextResponse } from "next/server";
import { Redis } from "@upstash/redis";
import twilio from "twilio";
import * as StellarSdk from "@stellar/stellar-sdk";

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || "",
  token: process.env.UPSTASH_REDIS_REST_TOKEN || "",
});

const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

const horizon = new StellarSdk.Horizon.Server("https://horizon-testnet.stellar.org");

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const destination = searchParams.get("destination");

  if (!destination) {
    return NextResponse.json({ error: "Destination is required" }, { status: 400 });
  }

  try {
    // 1. Fetch recent payments for this destination
    const payments = await horizon.payments()
      .forAccount(destination)
      .order("desc")
      .limit(10)
      .call();

    const results = [];

    for (const payment of payments.records) {
      // We need the transaction to get the memo
      // Note: In a high-traffic app, you should cache transaction details
      const tx = await payment.transaction();
      
      if (tx.memo_type === "id") {
        const memoId = tx.memo;
        const redisKey = `memo:${memoId}`;
        
        // 2. Check if this memoId is in our pending list
        const storedDataRaw = await redis.get(redisKey);
        if (storedDataRaw) {
          const storedData = typeof storedDataRaw === "string" ? JSON.parse(storedDataRaw) : storedDataRaw;
          
          if (storedData.status === "pending") {
            // 3. Trigger SMS via Twilio
            const message = `Stellar Payment Received! ${payment.amount} ${payment.asset_code || "XLM"} has been successfully sent to ${destination}.`;
            
            const smsPromises = [];
            if (storedData.senderPhone) {
              smsPromises.push(
                twilioClient.messages.create({
                  body: message,
                  from: process.env.TWILIO_PHONE_NUMBER,
                  to: storedData.senderPhone,
                })
              );
            }
            if (storedData.receiverPhone) {
              smsPromises.push(
                twilioClient.messages.create({
                  body: message,
                  from: process.env.TWILIO_PHONE_NUMBER,
                  to: storedData.receiverPhone,
                })
              );
            }

            await Promise.all(smsPromises);

            // 4. Mark as completed in Redis
            await redis.set(redisKey, JSON.stringify({ ...storedData, status: "completed" }), { ex: 86400 });
            results.push({ memoId, status: "notified" });
          }
        }
      }
    }

    return NextResponse.json({ results });
  } catch (error) {
    console.error("Watcher error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
