import { Response } from 'express';
import { ApiResponse } from '../types';

export class ResponseHelper {
  /**
   * 成功响应
   */
  static success<T>(res: Response, data?: T, message = 'success'): Response {
    const response: ApiResponse<T> = {
      code: 0,
      message,
      data,
      timestamp: Date.now()
    };
    return res.json(response);
  }

  /**
   * 分页响应
   */
  static paginated<T>(
    res: Response,
    list: T[],
    total: number,
    page: number,
    pageSize: number,
    message = 'success'
  ): Response {
    const response: ApiResponse = {
      code: 0,
      message,
      data: {
        list,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize)
      },
      timestamp: Date.now()
    };
    return res.json(response);
  }

  /**
   * 错误响应
   */
  static error(res: Response, code: number, message: string, statusCode = 400): Response {
    const response: ApiResponse = {
      code,
      message,
      timestamp: Date.now()
    };
    return res.status(statusCode).json(response);
  }

  /**
   * 参数错误
   */
  static badRequest(res: Response, message = 'Invalid parameters'): Response {
    return this.error(res, 400, message, 400);
  }

  /**
   * 未授权
   */
  static unauthorized(res: Response, message = 'Unauthorized'): Response {
    return this.error(res, 401, message, 401);
  }

  /**
   * 禁止访问
   */
  static forbidden(res: Response, message = 'Forbidden'): Response {
    return this.error(res, 403, message, 403);
  }

  /**
   * 资源未找到
   */
  static notFound(res: Response, message = 'Resource not found'): Response {
    return this.error(res, 404, message, 404);
  }

  /**
   * 服务器错误
   */
  static serverError(res: Response, message = 'Internal server error'): Response {
    return this.error(res, 500, message, 500);
  }
}

export default ResponseHelper;
