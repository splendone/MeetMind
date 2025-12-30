import { Request, Response, NextFunction } from 'express';
import { redisClient } from '../config/database';
import ResponseHelper from '../utils/response';
import config from '../config';

/**
 * Redis实现的滑动窗口限流中间件
 */
export function rateLimiter(
  maxRequests: number = config.rateLimit.maxRequests,
  windowMs: number = config.rateLimit.windowMs
) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // 获取用户标识（优先使用userId，否则使用IP）
      const identifier = req.user?.userId?.toString() || req.ip || 'anonymous';
      const key = `ratelimit:${identifier}:${req.path}`;
      const now = Date.now();
      const windowStart = now - windowMs;

      // 使用Redis sorted set实现滑动窗口
      // 1. 移除窗口外的请求记录
      await redisClient.zRemRangeByScore(key, 0, windowStart);

      // 2. 获取当前窗口内的请求数
      const requestCount = await redisClient.zCard(key);

      if (requestCount >= maxRequests) {
        return ResponseHelper.error(
          res,
          429,
          'Too many requests, please try again later',
          429
        );
      }

      // 3. 添加当前请求
      await redisClient.zAdd(key, {
        score: now,
        value: `${now}-${Math.random()}`
      });

      // 4. 设置key过期时间
      await redisClient.expire(key, Math.ceil(windowMs / 1000));

      next();
    } catch (error) {
      // 如果Redis出错，不阻塞请求，仅记录日志
      console.error('Rate limiter error:', error);
      next();
    }
  };
}

export default rateLimiter;
