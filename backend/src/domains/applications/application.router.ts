import { Router } from 'express';
import { applicationController } from './application.controller';
import { authenticate } from '../../middleware/authenticate';

export const applicationRouter = Router();
applicationRouter.patch('/:id/approve', authenticate, applicationController.approve.bind(applicationController));
applicationRouter.patch('/:id/reject',  authenticate, applicationController.reject.bind(applicationController));
