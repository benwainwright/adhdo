export const HttpStatus = {
  Ok: 200,
  Created: 201,
  Found: 302,
  NotModified: 304,
  BadRequest: 400,
  Unauthorised: 401,
  Forbidden: 403,
  NotFound: 404,
  Conflict: 409,
  Gone: 410,
  ServerError: 500,
  Unavailable: 503,
} as const;
