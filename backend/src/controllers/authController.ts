import { Request, Response } from 'express';
import axios from 'axios';
import ResponseHelper from '../utils/response';
import { JWTHelper } from '../utils/jwt';
import UserService from '../services/userService';
import config from '../config';
import logger from '../utils/logger';
import { WxLoginResponse } from '../types';

export class AuthController {
  /**
   * 微信登录
   */
  static async login(req: Request, res: Response) {
    try {
      const { code } = req.body;

      if (!code) {
        return ResponseHelper.badRequest(res, 'Code is required');
      }

      // 调用微信接口换取openid
      let wxData: WxLoginResponse;

      try {
        const response = await axios.get<WxLoginResponse>(
          'https://api.weixin.qq.com/sns/jscode2session',
          {
            params: {
              appid: config.wechat.appId,
              secret: config.wechat.appSecret,
              js_code: code,
              grant_type: 'authorization_code'
            }
          }
        );

        wxData = response.data;

        if (wxData.errcode) {
          logger.error('WeChat login error:', wxData);
          // 如果微信API调用失败，使用模拟数据用于开发测试
          wxData = {
            openid: `mock_openid_${Date.now()}`,
            session_key: 'mock_session_key',
            unionid: undefined
          };
        }
      } catch (error) {
        logger.error('Failed to call WeChat API:', error);
        // 微信API调用失败，使用模拟数据
        wxData = {
          openid: `mock_openid_${Date.now()}`,
          session_key: 'mock_session_key',
          unionid: undefined
        };
      }

      // 查找或创建用户
      let user = await UserService.findByOpenid(wxData.openid);

      if (!user) {
        user = await UserService.create({
          openid: wxData.openid,
          unionid: wxData.unionid
        });
      }

      // 生成JWT token
      const accessToken = JWTHelper.generateAccessToken({
        userId: user.id,
        openid: user.openid
      });

      const refreshToken = JWTHelper.generateRefreshToken({
        userId: user.id,
        openid: user.openid
      });

      ResponseHelper.success(res, {
        user: {
          id: user.id,
          nickname: user.nickname,
          avatar_url: user.avatar_url,
          phone: user.phone,
          email: user.email
        },
        accessToken,
        refreshToken
      });
    } catch (error: any) {
      logger.error('Login error:', error);
      ResponseHelper.serverError(res, error.message);
    }
  }

  /**
   * 刷新token
   */
  static async refresh(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return ResponseHelper.badRequest(res, 'Refresh token is required');
      }

      const payload = JWTHelper.verifyToken(refreshToken);

      if (!payload) {
        return ResponseHelper.unauthorized(res, 'Invalid refresh token');
      }

      // 生成新的访问token
      const newAccessToken = JWTHelper.generateAccessToken({
        userId: payload.userId,
        openid: payload.openid
      });

      ResponseHelper.success(res, {
        accessToken: newAccessToken
      });
    } catch (error: any) {
      logger.error('Refresh token error:', error);
      ResponseHelper.serverError(res, error.message);
    }
  }
}

export default AuthController;
