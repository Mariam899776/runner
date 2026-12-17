import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { connectDB } from './config/db.js';
import { errorHandler, notFoundHandler } from './middleware/error.js';
import { optionalAuth } from './middleware/auth.js';
import { publicLimiter } from './middleware/rateLimits.js';
import routes from './routes/index.js';

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false, // the SPA sets its own policy at the edge
}));

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

// Same-origin calls from the deployed SPA (its own *.vercel.app domain, including
// preview deployments) plus any origin listed in CLIENT_ORIGIN.
const isFirstParty = (origin) => {
  if (allowedOrigins.includes(origin)) return true;
  try {
    const { hostname } = new URL(origin);
    return hostname === 'vercel.app' || hostname.endsWith('.vercel.app');
  } catch {
    return false;
  }
};

app.use(cors({
  origin(origin, callback) {
    // Refuse by omitting the CORS headers (the browser then blocks the read);
    // throwing here would turn a cross-origin probe into a 500.
    if (!origin || isFirstParty(origin)) return callback(null, true);
    return callback(null, false);
  },
  credentials: true,
}));

app.use(express.json({ limit: '200kb' }));
app.use(express.urlencoded({ extended: false, limit: '200kb' }));
app.use(cookieParser());
if (process.env.NODE_ENV !== 'test') app.use(morgan('tiny'));

const dbConfigured = () => Boolean(process.env.MONGODB_URI);

// Without a database the API answers honestly instead of crashing, so a deployment
// can be verified before the connection string exists.
app.use('/api', (req, res, next) => {
  if (dbConfigured() || req.path === '/health') return next();
  return res.status(503).json({
    success: false,
    message: 'The store database is not configured yet. Set MONGODB_URI on the server.',
    code: 'db_not_configured',
  });
});

// Connect before the first handler so serverless cold starts and long-running servers behave the same.
app.use(async (req, res, next) => {
  if (!dbConfigured()) return next();
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

app.use('/api', publicLimiter, optionalAuth, routes);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
