import { Router } from 'express';
import AuthController from '../controllers/authController';
import { validate, userSchemas } from '../utils/validator';

const router = Router();

/**
 * @route POST /api/v1/auth/login
 * @desc 微信登录
 * @access Public
 */
router.post('/login', validate(userSchemas.login), AuthController.login);

/**
 * @route POST /api/v1/auth/refresh
 * @desc 刷新token
 * @access Public
 */
router.post('/refresh', AuthController.refresh);

export default router;
