import { Router } from 'express';
import { authController } from './auth.controller';
import { validate } from '../../middleware/validate';
import { authenticate } from '../../middleware/authenticate';
import { RegisterDto, LoginDto } from './auth.dto';

export const authRouter = Router();
authRouter.post('/register', validate(RegisterDto), authController.register.bind(authController));
authRouter.post('/login',    validate(LoginDto),    authController.login.bind(authController));
authRouter.post('/refresh',                         authController.refresh.bind(authController));
authRouter.post('/logout',   authenticate,          authController.logout.bind(authController));
