import mongoose from 'mongoose';

let cached = global.__runnerMongo;
if (!cached) cached = global.__runnerMongo = { conn: null, promise: null };

/**
 * Serverless-safe connection: reused across invocations instead of reconnecting
 * on every request, which is what exhausts Atlas connection limits.
 */
export async function connectDB() {
  if (cached.conn) return cached.conn;
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set');

  if (!cached.promise) {
    mongoose.set('strictQuery', true);
    cached.promise = mongoose.connect(uri, {
      serverSelectionTimeoutMS: 12000,
      maxPoolSize: Number(process.env.MONGO_POOL_MAX || 10),
      autoIndex: process.env.NODE_ENV !== 'production',
    }).then((m) => m);
  }
  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }
  return cached.conn;
}

export const isConnected = () => mongoose.connection.readyState === 1;

export default connectDB;
