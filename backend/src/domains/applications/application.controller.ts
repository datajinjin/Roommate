import { Request, Response, NextFunction } from 'express';
import { applicationService } from './application.service';

export class ApplicationController {
  async apply(req: Request, res: Response, next: NextFunction) {
    try { res.status(201).json({ success: true, data: await applicationService.apply(req.params.postId, req.user!.userId, req.body.message) }); } catch(e){next(e);}
  }
  async listByPost(req: Request, res: Response, next: NextFunction) {
    try { res.json({ success: true, data: await applicationService.listByPost(req.params.postId, req.user!.userId) }); } catch(e){next(e);}
  }
  async approve(req: Request, res: Response, next: NextFunction) {
    try { res.json({ success: true, data: await applicationService.updateStatus(req.params.id, req.user!.userId, 'APPROVED') }); } catch(e){next(e);}
  }
  async reject(req: Request, res: Response, next: NextFunction) {
    try { res.json({ success: true, data: await applicationService.updateStatus(req.params.id, req.user!.userId, 'REJECTED') }); } catch(e){next(e);}
  }
}
export const applicationController = new ApplicationController();
