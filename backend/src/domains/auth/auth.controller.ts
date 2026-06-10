import { Request, Response, NextFunction } from 'express';
import { authService } from './auth.service';

const COOKIE = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' as const, maxAge: 7 * 24 * 60 * 60 * 1000 };

export class AuthController {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const r = await authService.register(req.body);
      res.cookie('refreshToken', r.refreshToken, COOKIE);
      res.status(201).json({ success: true, data: { user: r.user, accessToken: r.accessToken } });
    } catch (e) { next(e); }
  }
  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const r = await authService.login(req.body);
      res.cookie('refreshToken', r.refreshToken, COOKIE);
      res.json({ success: true, data: { user: r.user, accessToken: r.accessToken } });
    } catch (e) { next(e); }
  }
  async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const r = await authService.refresh(req.cookies?.refreshToken);
      res.json({ success: true, data: r });
    } catch (e) { next(e); }
  }
  async logout(_req: Request, res: Response) {
    res.clearCookie('refreshToken');
    res.json({ success: true, data: { message: '로그아웃 되었습니다.' } });
  }
}
export const authController = new AuthController();
