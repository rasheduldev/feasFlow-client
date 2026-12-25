import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

const mongodbUri = process.env.MONGODB_URI;
const databaseName = process.env.MONGODB_DB_NAME || "feastFlowDB";

if (!mongodbUri) {
  // Do not throw at import time (breaks Next.js build/dev). Auth routes will fail
  // until MONGODB_URI is configured in web/.env.local.
  console.warn(
    "[auth] Missing MONGODB_URI. Set it in web/.env.local before using signup/signin.",
  );
}

const resolvedMongoUri = mongodbUri || "mongodb://127.0.0.1:27017/feastflow";

const globalForMongo = globalThis as unknown as {
  _feastflowMongoClient?: MongoClient;
};

const mongoClient =
  globalForMongo._feastflowMongoClient ?? new MongoClient(resolvedMongoUri);

if (process.env.NODE_ENV !== "production") {
  globalForMongo._feastflowMongoClient = mongoClient;
}

const db = mongoClient.db(databaseName);

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
const authBaseUrl =
  process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const auth = betterAuth({
  appName: "FeastFlow",
  baseURL: authBaseUrl,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db),
  plugins: [
    jwt({
      jwt: {
        issuer: authBaseUrl,
        audience: authBaseUrl,
        expirationTime: "15m",
        definePayload: ({ user }) => ({
          role: user.role || "customer",
          email: user.email,
          name: user.name,
        }),
      },
    }),
  ],
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },
  socialProviders:
    googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        }
      : {},
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: false, // Prevent role self-assignment during signup.
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },
  trustedOrigins: [
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    "http://localhost:3000",
  ],
});
