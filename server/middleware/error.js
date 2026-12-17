import { ApiError } from '../utils/ApiError.js';

export function notFoundHandler(req, res) {
  res.status(404).json({ success: false, message: 'That endpoint does not exist.' });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return;

  if (err instanceof ApiError) {
    return res.status(err.status).json({
      success: false,
      message: err.message,
      ...(err.details ? { errors: err.details } : {}),
    });
  }

  if (err?.name === 'ValidationError') {
    const errors = Object.entries(err.errors).map(([field, e]) => ({ field, message: e.message }));
    return res.status(400).json({ success: false, message: 'Please check the highlighted fields.', errors });
  }

  if (err?.code === 11000) {
    const field = Object.keys(err.keyPattern || { field: 1 })[0];
    return res.status(409).json({ success: false, message: `That ${field} is already in use.` });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'That identifier is not valid.' });
  }

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'That request body is not valid JSON.' });
  }

  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ success: false, message: 'That request is too large.' });
  }

  console.error('[api] unhandled error:', err?.message);
  // Signed-in admins get the real message so a production fault is diagnosable;
  // everyone else gets the plain apology.
  const detail = req.user?.role === 'admin' ? { detail: err?.message } : {};
  return res.status(500).json({ success: false, message: 'Something went wrong on our side.', ...detail });
}
