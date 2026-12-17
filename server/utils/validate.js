import { badRequest } from './ApiError.js';

/** Validate with zod and replace req.body/query with the parsed value. */
export function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (result.success) {
      if (source === 'body') req.body = result.data;
      else req.validatedQuery = result.data;
      return next();
    }
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join('.') || source,
      message: issue.message,
    }));
    return next(badRequest('Please check the highlighted fields.', errors));
  };
}

export default validate;
