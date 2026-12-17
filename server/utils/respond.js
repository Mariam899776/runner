/** One response shape everywhere: { success, data } or { success, message, errors }. */
export const ok = (res, data, status = 200) => res.status(status).json({ success: true, data });
export const created = (res, data) => ok(res, data, 201);
export const page = (res, items, meta) => res.json({ success: true, data: items, meta });
export const fail = (res, status, message, errors) =>
  res.status(status).json({ success: false, message, ...(errors ? { errors } : {}) });
