import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger';
import ResponseHelper from '../utils/response';

/**
 * 全局错误处理中间件
 */
export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  logger.error('Error occurred:', {
    error: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    body: req.body,
    user: req.user
  });

  // Joi验证错误
  if (err.isJoi) {
    return ResponseHelper.badRequest(res, err.message);
  }

  // 数据库错误
  if (err.code === 'ER_DUP_ENTRY') {
    return ResponseHelper.error(res, 409, 'Resource already exists', 409);
  }

  // JWT错误
  if (err.name === 'JsonWebTokenError') {
    return ResponseHelper.unauthorized(res, 'Invalid token');
  }

  if (err.name === 'TokenExpiredError') {
    return ResponseHelper.unauthorized(res, 'Token expired');
  }

  // 默认服务器错误
  return ResponseHelper.serverError(res, err.message || 'Internal server error');
}

/**
 * 404处理中间件
 */
export function notFoundHandler(req: Request, res: Response) {
  ResponseHelper.notFound(res, `Route ${req.url} not found`);
}

export default errorHandler;
