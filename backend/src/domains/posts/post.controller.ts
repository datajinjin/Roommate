import { Request, Response, NextFunction } from 'express';
import { postService } from './post.service';

export class PostController {
  async findAll(req: Request, res: Response, next: NextFunction) {
    try { const r = await postService.findAll(req.query as any); res.json({ success: true, ...r }); } catch(e){next(e);}
  }
  async findOne(req: Request, res: Response, next: NextFunction) {
    try { res.json({ success: true, data: await postService.findOne(req.params.id) }); } catch(e){next(e);}
  }
  async create(req: Request, res: Response, next: NextFunction) {
    try { res.status(201).json({ success: true, data: await postService.create(req.user!.userId, req.body) }); } catch(e){next(e);}
  }
  async update(req: Request, res: Response, next: NextFunction) {
    try { res.json({ success: true, data: await postService.update(req.params.id, req.user!.userId, req.body) }); } catch(e){next(e);}
  }
  async delete(req: Request, res: Response, next: NextFunction) {
    try { await postService.delete(req.params.id, req.user!.userId); res.json({ success: true, data: { message: '삭제됨' } }); } catch(e){next(e);}
  }
  async close(req: Request, res: Response, next: NextFunction) {
    try { res.json({ success: true, data: await postService.close(req.params.id, req.user!.userId) }); } catch(e){next(e);}
  }
}
export const postController = new PostController();
