import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError';

export const errorHandler = (err: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ApiError)
    return res.status(err.statusCode).json({ success: false, error: { code: err.code, message: err.message } });
  if ((err as any).code === 'P2002')
    return res.status(409).json({ success: false, error: { code: 'CONFLICT', message: '이미 존재하는 데이터입니다.' } });
  console.error(err);
  return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: '서버 오류가 발생했습니다.' } });
};
