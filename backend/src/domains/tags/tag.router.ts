import { Router } from 'express';
import { prisma } from '../../lib/prisma';

export const tagRouter = Router();
tagRouter.get('/', async (_req, res, next) => {
  try { res.json({ success: true, data: await prisma.tag.findMany({ orderBy: { name: 'asc' } }) }); }
  catch(e){next(e);}
});
