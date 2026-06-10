import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../lib/jwt';
import { ApiError } from '../utils/ApiError';

export const authenticate = (req: Request, _res: Response, next: NextFunction) => {
  try {
    const h = req.headers.authorization;
    if (!h?.startsWith('Bearer ')) throw ApiError.unauthorized();
    req.user = verifyAccessToken(h.split(' ')[1]);
    next();
  } catch { next(ApiError.unauthorized('유효하지 않은 토큰입니다.')); }
};
