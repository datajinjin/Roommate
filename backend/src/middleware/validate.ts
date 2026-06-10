import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { ApiError } from '../utils/ApiError';

export const validate = (schema: ZodSchema) => (req: Request, _res: Response, next: NextFunction) => {
  try { req.body = schema.parse(req.body); next(); }
  catch (e) {
    if (e instanceof ZodError) next(ApiError.badRequest(e.errors.map(x => x.message).join(', ')));
    else next(e);
  }
};
