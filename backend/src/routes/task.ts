import { Router } from 'express';
import TaskController from '../controllers/taskController';
import { authenticate } from '../middlewares/auth';
import { validate, taskSchemas } from '../utils/validator';

const router = Router();

// 所有任务路由都需要认证
router.use(authenticate);

/**
 * @route POST /api/v1/tasks
 * @desc 创建任务
 * @access Private
 */
router.post('/', validate(taskSchemas.create), TaskController.create);

/**
 * @route GET /api/v1/tasks
 * @desc 获取任务列表
 * @access Private
 */
router.get('/', TaskController.list);

/**
 * @route GET /api/v1/tasks/:id
 * @desc 获取任务详情
 * @access Private
 */
router.get('/:id', TaskController.getDetail);

/**
 * @route PUT /api/v1/tasks/:id
 * @desc 更新任务
 * @access Private
 */
router.put('/:id', validate(taskSchemas.update), TaskController.update);

/**
 * @route DELETE /api/v1/tasks/:id
 * @desc 删除任务
 * @access Private
 */
router.delete('/:id', TaskController.delete);

/**
 * @route POST /api/v1/tasks/:id/complete
 * @desc 完成任务
 * @access Private
 */
router.post('/:id/complete', TaskController.complete);

export default router;
