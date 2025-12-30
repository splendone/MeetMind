import { Request, Response, NextFunction } from 'express';
import { JWTHelper } from '../utils/jwt';
import ResponseHelper from '../utils/response';

/**
 * JWT认证中间件
 */
export function authenticate(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return ResponseHelper.unauthorized(res, 'No token provided');
    }

    const token = authHeader.substring(7);
    const payload = JWTHelper.verifyToken(token);

    if (!payload) {
      return ResponseHelper.unauthorized(res, 'Invalid or expired token');
    }

    req.user = payload;
    next();
  } catch (error) {
    return ResponseHelper.unauthorized(res, 'Authentication failed');
  }
}

/**
 * 可选认证中间件（用于公开接口，但需要识别用户身份）
 */
export function optionalAuthenticate(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const payload = JWTHelper.verifyToken(token);
      
      if (payload) {
        req.user = payload;
      }
    }

    next();
  } catch (error) {
    next();
  }
}

export default authenticate;
