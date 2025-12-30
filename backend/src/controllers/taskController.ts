import { Request, Response } from 'express';
import ResponseHelper from '../utils/response';
import TaskService from '../services/taskService';
import MeetingService from '../services/meetingService';
import logger from '../utils/logger';

export class TaskController {
  /**
   * 创建任务
   */
  static async create(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const { meeting_id } = req.body;

      // 检查会议访问权限
      const hasAccess = await MeetingService.checkAccess(meeting_id, userId);
      if (!hasAccess) {
        return ResponseHelper.forbidden(res, 'No permission to create task for this meeting');
      }

      const task = await TaskService.create(req.body);

      ResponseHelper.success(res, task, 'Task created successfully');
    } catch (error: any) {
      logger.error('Create task error:', error);
      ResponseHelper.serverError(res, error.message);
    }
  }

  /**
   * 获取任务列表
   */
  static async list(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const {
        page = 1,
        pageSize = 10,
        meeting_id,
        assignee_id,
        status,
        priority
      } = req.query;

      const result = await TaskService.list({
        page: Number(page),
        pageSize: Number(pageSize),
        meeting_id: meeting_id ? Number(meeting_id) : undefined,
        assignee_id: assignee_id ? Number(assignee_id) : undefined,
        status: status as any,
        priority: priority as string
      });

      ResponseHelper.paginated(
        res,
        result.list,
        result.total,
        result.page,
        result.pageSize
      );
    } catch (error: any) {
      logger.error('List tasks error:', error);
      ResponseHelper.serverError(res, error.message);
    }
  }

  /**
   * 获取任务详情
   */
  static async getDetail(req: Request, res: Response) {
    try {
      const taskId = Number(req.params.id);
      const task = await TaskService.findById(taskId);

      if (!task) {
        return ResponseHelper.notFound(res, 'Task not found');
      }

      ResponseHelper.success(res, task);
    } catch (error: any) {
      logger.error('Get task detail error:', error);
      ResponseHelper.serverError(res, error.message);
    }
  }

  /**
   * 更新任务
   */
  static async update(req: Request, res: Response) {
    try {
      const taskId = Number(req.params.id);
      const task = await TaskService.findById(taskId);

      if (!task) {
        return ResponseHelper.notFound(res, 'Task not found');
      }

      const updated = await TaskService.update(taskId, req.body);

      ResponseHelper.success(res, updated, 'Task updated successfully');
    } catch (error: any) {
      logger.error('Update task error:', error);
      ResponseHelper.serverError(res, error.message);
    }
  }

  /**
   * 删除任务
   */
  static async delete(req: Request, res: Response) {
    try {
      const taskId = Number(req.params.id);
      const task = await TaskService.findById(taskId);

      if (!task) {
        return ResponseHelper.notFound(res, 'Task not found');
      }

      await TaskService.delete(taskId);

      ResponseHelper.success(res, null, 'Task deleted successfully');
    } catch (error: any) {
      logger.error('Delete task error:', error);
      ResponseHelper.serverError(res, error.message);
    }
  }

  /**
   * 完成任务
   */
  static async complete(req: Request, res: Response) {
    try {
      const taskId = Number(req.params.id);
      const task = await TaskService.findById(taskId);

      if (!task) {
        return ResponseHelper.notFound(res, 'Task not found');
      }

      const completed = await TaskService.complete(taskId);

      ResponseHelper.success(res, completed, 'Task completed');
    } catch (error: any) {
      logger.error('Complete task error:', error);
      ResponseHelper.serverError(res, error.message);
    }
  }
}

export default TaskController;
