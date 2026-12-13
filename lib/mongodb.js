import { GridFSBucket, MongoClient } from "mongodb";

const globalMongo = globalThis;

export function getMongoClient() {
  const uri = process.env.MongoDb_URI;
  if (!uri) throw new Error("MongoDb_URI is not configured.");

  if (!globalMongo.rohanMongoClient) {
    globalMongo.rohanMongoClient = new MongoClient(uri, { serverSelectionTimeoutMS: 8000, maxPoolSize: 10 });
  }

  return globalMongo.rohanMongoClient;
}

async function getMongoDatabase() {
  const client = getMongoClient();
  if (!globalMongo.rohanMongoClientPromise) {
    globalMongo.rohanMongoClientPromise = client.connect().catch((error) => {
      globalMongo.rohanMongoClientPromise = null;
      throw error;
    });
  }

  const connectedClient = await globalMongo.rohanMongoClientPromise;
  return connectedClient.db("rohan_portfolio");
}

export async function getCommunityCollection() {
  const collection = (await getMongoDatabase()).collection("community_posts");

  if (!globalMongo.rohanCommunityIndexesPromise) {
    globalMongo.rohanCommunityIndexesPromise = collection.createIndex({ createdAt: -1 }).catch((error) => {
      globalMongo.rohanCommunityIndexesPromise = null;
      throw error;
    });
  }

  await globalMongo.rohanCommunityIndexesPromise;
  return collection;
}

export async function getRateLimitCollection() {
  const collection = (await getMongoDatabase()).collection("community_rate_limits");

  if (!globalMongo.rohanRateLimitIndexesPromise) {
    globalMongo.rohanRateLimitIndexesPromise = collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }).catch((error) => {
      globalMongo.rohanRateLimitIndexesPromise = null;
      throw error;
    });
  }

  await globalMongo.rohanRateLimitIndexesPromise;
  return collection;
}

export async function getCommunityImageBucket() {
  const database = await getMongoDatabase();
  if (!globalMongo.rohanCommunityImageBucket) {
    globalMongo.rohanCommunityImageBucket = new GridFSBucket(database, { bucketName: "community_images" });
  }
  return globalMongo.rohanCommunityImageBucket;
}