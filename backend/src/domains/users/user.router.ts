import { Router } from 'express';
import { userController } from './user.controller';
import { authenticate } from '../../middleware/authenticate';
import { validate } from '../../middleware/validate';
import { UpdateProfileDto } from './user.dto';

export const userRouter = Router();
userRouter.get('/me',              authenticate, userController.getMe.bind(userController));
userRouter.patch('/me',            authenticate, validate(UpdateProfileDto), userController.updateMe.bind(userController));
userRouter.get('/me/posts',        authenticate, userController.getMyPosts.bind(userController));
userRouter.get('/me/applications', authenticate, userController.getMyApplications.bind(userController));
