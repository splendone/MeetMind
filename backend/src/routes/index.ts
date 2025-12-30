import { Router } from 'express';
import authRoutes from './auth';
import userRoutes from './user';
import meetingRoutes from './meeting';
import taskRoutes from './task';

const router = Router();

// 健康检查
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

// API路由
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/meetings', meetingRoutes);
router.use('/tasks', taskRoutes);

export default router;
