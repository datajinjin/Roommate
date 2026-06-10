import { Request, Response, NextFunction } from 'express';
import { userService } from './user.service';

export class UserController {
  async getMe(req: Request, res: Response, next: NextFunction) {
    try { res.json({ success: true, data: await userService.findMe(req.user!.userId) }); } catch(e){next(e);}
  }
  async updateMe(req: Request, res: Response, next: NextFunction) {
    try { res.json({ success: true, data: await userService.updateMe(req.user!.userId, req.body) }); } catch(e){next(e);}
  }
  async getMyPosts(req: Request, res: Response, next: NextFunction) {
    try { res.json({ success: true, data: await userService.getMyPosts(req.user!.userId) }); } catch(e){next(e);}
  }
  async getMyApplications(req: Request, res: Response, next: NextFunction) {
    try { res.json({ success: true, data: await userService.getMyApplications(req.user!.userId) }); } catch(e){next(e);}
  }
}
export const userController = new UserController();
