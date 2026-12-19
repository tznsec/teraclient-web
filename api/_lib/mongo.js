const { MongoClient } = require("mongodb");

const DB_NAME = process.env.MONGODB_DB || "teraclient";

let cached = global.__teraMongo;
if (!cached) {
  cached = global.__teraMongo = { conn: null, promise: null };
}

async function getDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not configured");
  }
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 8000,
    });
    cached.promise = client.connect().then(async (c) => {
      const db = c.db(DB_NAME);
      try {
        await db.collection("users").createIndex({ usernameLower: 1 }, { unique: true });
      } catch (_) {}
      return db;
    });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}

module.exports = { getDb };
