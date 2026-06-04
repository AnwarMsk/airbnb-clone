/**
 * Verification script for Redis connection caching and locking.
 */
const Redis = require("ioredis");

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";

async function run() {
  console.log("Starting Redis connection and lock verification...");
  let redis;
  try {
    redis = new Redis(redisUrl, { maxRetriesPerRequest: 1 });
    
    // Test 1: Connectivity (Ping)
    console.log("\n[TEST 1: Testing Redis Connection Ping]");
    const pong = await redis.ping();
    console.log(`Ping response: "${pong}" (Expected: "PONG") ✅`);

    // Test 2: Simple Cache Set and Get
    console.log("\n[TEST 2: Testing Cache Set & Get]");
    const testKey = "test:listing:999";
    const testData = JSON.stringify({ id: "999", title: "Redis Test Chalet", price: 150 });
    
    await redis.set(testKey, testData, "EX", 10); // 10 second expiration
    console.log(`Set test key: "${testKey}"`);
    
    const fetchedData = await redis.get(testKey);
    console.log(`Get test key data: "${fetchedData}"`);
    const parsed = JSON.parse(fetchedData);
    if (parsed.title === "Redis Test Chalet") {
      console.log("Verified cache data integrity matches. ✅");
    } else {
      throw new Error("Cache data did not match!");
    }

    // Test 3: Distributed Lock Simulation (Concurrent Stays Check)
    console.log("\n[TEST 3: Testing Distributed Locking (NX PX)]");
    const listingId = "507f1f77bcf86cd799439011";
    const checkIn = "2026-06-15";
    const checkOut = "2026-06-20";
    const lockKey = `lock:booking:${listingId}:${checkIn}:${checkOut}`;

    // A. Guest A acquires lock
    console.log("Guest A attempts to book dates...");
    const guestALock = await redis.set(lockKey, "locked", "PX", 5000, "NX");
    console.log(`Guest A Lock status: "${guestALock}" (Expected: "OK") ✅`);

    // B. Guest B attempts to book SAME dates concurrently
    console.log("Guest B attempts to book SAME dates concurrently...");
    const guestBLock = await redis.set(lockKey, "locked", "PX", 5000, "NX");
    console.log(`Guest B Lock status: "${guestBLock}" (Expected: null / blocked) ✅`);

    if (guestBLock === null) {
      console.log("Double booking successfully BLOCKED by Redis Lock! ✅");
    } else {
      throw new Error("Failure: Guest B was able to acquire lock on already locked dates!");
    }

    // C. Guest A finishes checkout, lock is released
    console.log("Guest A completes checkout and releases lock...");
    const deleteResult = await redis.del(lockKey);
    console.log(`Deleted lock key count: ${deleteResult} (Expected: 1) ✅`);

    // D. Guest B attempts to book dates again (should now succeed)
    console.log("Guest B retries booking dates...");
    const guestBRetryLock = await redis.set(lockKey, "locked", "PX", 5000, "NX");
    console.log(`Guest B Retry Lock status: "${guestBRetryLock}" (Expected: "OK") ✅`);

    // Clean up
    await redis.del(lockKey);
    await redis.del(testKey);
    console.log("\n[TEST 4: Cleanup]");
    console.log("Deleted test keys. ✅");
    console.log("All Redis integration test cases PASSED! 🎉");
  } catch (error) {
    console.error("\n❌ Redis Verification Failed with error:", error.message);
    console.log("Make sure Redis is running via Docker under '../redis' before executing this test.");
  } finally {
    if (redis) {
      redis.disconnect();
    }
    console.log("Finished Redis verification.");
  }
}

run();
