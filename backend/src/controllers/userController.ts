import { Request, Response } from 'express';
import ResponseHelper from '../utils/response';
import UserService from '../services/userService';
import logger from '../utils/logger';

export class UserController {
  /**
   * 获取当前用户信息
   */
  static async getProfile(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const user = await UserService.findById(userId);

      if (!user) {
        return ResponseHelper.notFound(res, 'User not found');
      }

      ResponseHelper.success(res, {
        id: user.id,
        nickname: user.nickname,
        avatar_url: user.avatar_url,
        phone: user.phone,
        email: user.email,
        created_at: user.created_at
      });
    } catch (error: any) {
      logger.error('Get profile error:', error);
      ResponseHelper.serverError(res, error.message);
    }
  }

  /**
   * 更新用户信息
   */
  static async updateProfile(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const { nickname, phone, email } = req.body;

      const user = await UserService.update(userId, {
        nickname,
        phone,
        email
      });

      ResponseHelper.success(res, {
        id: user.id,
        nickname: user.nickname,
        avatar_url: user.avatar_url,
        phone: user.phone,
        email: user.email
      });
    } catch (error: any) {
      logger.error('Update profile error:', error);
      ResponseHelper.serverError(res, error.message);
    }
  }
}

export default UserController;
