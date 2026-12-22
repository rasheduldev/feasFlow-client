import { MongoClient, type Db } from "mongodb";

const mongodbUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/feastflow";
const databaseName = process.env.MONGODB_DB_NAME || "feastFlowDB";

const globalForMongo = globalThis as unknown as {
  _feastflowMongoClientPromise?: Promise<MongoClient>;
  _feastflowMongoClient?: MongoClient;
};

function getMongoClient(): MongoClient {
  if (globalForMongo._feastflowMongoClient) return globalForMongo._feastflowMongoClient;
  const client = new MongoClient(mongodbUri);
  globalForMongo._feastflowMongoClient = client;
  return client;
}

export async function getDb(): Promise<Db> {
  const client = getMongoClient();
  // MongoClient.connect() is idempotent; safe to call multiple times.
  if (!globalForMongo._feastflowMongoClientPromise) {
    globalForMongo._feastflowMongoClientPromise = client.connect();
  }
  await globalForMongo._feastflowMongoClientPromise;
  return client.db(databaseName);
}

export function serializeId(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "toString" in value) {
    return (value as { toString(): string }).toString();
  }
  return String(value ?? "");
}
