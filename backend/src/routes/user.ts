import { Router } from 'express';
import UserController from '../controllers/userController';
import { authenticate } from '../middlewares/auth';
import { validate, userSchemas } from '../utils/validator';

const router = Router();

// 所有用户路由都需要认证
router.use(authenticate);

/**
 * @route GET /api/v1/users/profile
 * @desc 获取当前用户信息
 * @access Private
 */
router.get('/profile', UserController.getProfile);

/**
 * @route PUT /api/v1/users/profile
 * @desc 更新用户信息
 * @access Private
 */
router.put(
  '/profile',
  validate(userSchemas.updateProfile),
  UserController.updateProfile
);

export default router;
