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
      // A small pool per function instance keeps an M0 cluster well inside its
      // connection limit when several instances run at once.
      maxPoolSize: Number(process.env.MONGO_POOL_MAX || 5),
      minPoolSize: 0,
      maxIdleTimeMS: 45000,
      retryWrites: true,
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

/**
 * Atlas occasionally closes an idle pooled socket and the next operation on it
 * fails with a TLS alert. Dropping the cached connection and reconnecting once
 * turns that into a retry instead of a 500.
 */
export async function withDbRetry(fn) {
  await connectDB();
  try {
    return await fn();
  } catch (err) {
    const retriable = /connection pool|tls|socket|topology|network/i.test(String(err?.message || ''));
    if (!retriable) throw err;
    cached.conn = null;
    cached.promise = null;
    await connectDB();
    return fn();
  }
}

export const isConnected = () => mongoose.connection.readyState === 1;

export default connectDB;
