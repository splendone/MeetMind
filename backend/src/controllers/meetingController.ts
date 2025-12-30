import { Request, Response } from 'express';
import ResponseHelper from '../utils/response';
import MeetingService from '../services/meetingService';
import TranscriptionService from '../services/transcriptionService';
import AIService from '../services/aiService';
import TaskService from '../services/taskService';
import { mysqlPool } from '../config/database';
import logger from '../utils/logger';
import { MeetingStatus, TranscriptionStatus, SummaryStatus } from '../types';

export class MeetingController {
  /**
   * 创建会议
   */
  static async create(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const meeting = await MeetingService.create(userId, req.body);

      ResponseHelper.success(res, meeting, 'Meeting created successfully');
    } catch (error: any) {
      logger.error('Create meeting error:', error);
      ResponseHelper.serverError(res, error.message);
    }
  }

  /**
   * 获取会议列表
   */
  static async list(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const { page = 1, pageSize = 10, status, startDate, endDate } = req.query;

      const result = await MeetingService.list({
        userId,
        page: Number(page),
        pageSize: Number(pageSize),
        status: status as any,
        startDate: startDate as string,
        endDate: endDate as string
      });

      ResponseHelper.paginated(
        res,
        result.list,
        result.total,
        result.page,
        result.pageSize
      );
    } catch (error: any) {
      logger.error('List meetings error:', error);
      ResponseHelper.serverError(res, error.message);
    }
  }

  /**
   * 获取会议详情
   */
  static async getDetail(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const meetingId = Number(req.params.id);

      // 检查访问权限
      const hasAccess = await MeetingService.checkAccess(meetingId, userId);
      if (!hasAccess) {
        return ResponseHelper.forbidden(res, 'No permission to access this meeting');
      }

      const meeting = await MeetingService.findById(meetingId);
      if (!meeting) {
        return ResponseHelper.notFound(res, 'Meeting not found');
      }

      // 获取参会人员
      const participants = await MeetingService.getParticipants(meetingId);

      // 获取转写记录（如果有）
      let transcription = null;
      if (meeting.transcription_status === TranscriptionStatus.COMPLETED) {
        transcription = await TranscriptionService.getTranscription(meetingId);
      }

      // 获取摘要（如果有）
      let summary = null;
      if (meeting.summary_status === SummaryStatus.COMPLETED) {
        const [rows] = await mysqlPool.query(
          'SELECT * FROM meeting_summaries WHERE meeting_id = ?',
          [meetingId]
        );
        summary = (rows as any)[0] || null;
      }

      ResponseHelper.success(res, {
        ...meeting,
        participants,
        transcription: transcription
          ? {
              fullText: transcription.fullText,
              segments: transcription.segments
            }
          : null,
        summary
      });
    } catch (error: any) {
      logger.error('Get meeting detail error:', error);
      ResponseHelper.serverError(res, error.message);
    }
  }

  /**
   * 更新会议
   */
  static async update(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const meetingId = Number(req.params.id);

      const meeting = await MeetingService.findById(meetingId);
      if (!meeting) {
        return ResponseHelper.notFound(res, 'Meeting not found');
      }

      if (meeting.creator_id !== userId) {
        return ResponseHelper.forbidden(res, 'Only creator can update meeting');
      }

      const updated = await MeetingService.update(meetingId, req.body);

      ResponseHelper.success(res, updated, 'Meeting updated successfully');
    } catch (error: any) {
      logger.error('Update meeting error:', error);
      ResponseHelper.serverError(res, error.message);
    }
  }

  /**
   * 删除会议
   */
  static async delete(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const meetingId = Number(req.params.id);

      const meeting = await MeetingService.findById(meetingId);
      if (!meeting) {
        return ResponseHelper.notFound(res, 'Meeting not found');
      }

      if (meeting.creator_id !== userId) {
        return ResponseHelper.forbidden(res, 'Only creator can delete meeting');
      }

      await MeetingService.delete(meetingId);

      ResponseHelper.success(res, null, 'Meeting deleted successfully');
    } catch (error: any) {
      logger.error('Delete meeting error:', error);
      ResponseHelper.serverError(res, error.message);
    }
  }

  /**
   * 开始会议
   */
  static async start(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const meetingId = Number(req.params.id);

      const meeting = await MeetingService.findById(meetingId);
      if (!meeting) {
        return ResponseHelper.notFound(res, 'Meeting not found');
      }

      if (meeting.creator_id !== userId) {
        return ResponseHelper.forbidden(res, 'Only creator can start meeting');
      }

      const updated = await MeetingService.start(meetingId);

      ResponseHelper.success(res, updated, 'Meeting started');
    } catch (error: any) {
      logger.error('Start meeting error:', error);
      ResponseHelper.serverError(res, error.message);
    }
  }

  /**
   * 结束会议
   */
  static async end(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const meetingId = Number(req.params.id);

      const meeting = await MeetingService.findById(meetingId);
      if (!meeting) {
        return ResponseHelper.notFound(res, 'Meeting not found');
      }

      if (meeting.creator_id !== userId) {
        return ResponseHelper.forbidden(res, 'Only creator can end meeting');
      }

      const updated = await MeetingService.end(meetingId);

      ResponseHelper.success(res, updated, 'Meeting ended');
    } catch (error: any) {
      logger.error('End meeting error:', error);
      ResponseHelper.serverError(res, error.message);
    }
  }

  /**
   * 处理录音转写（演示版本）
   */
  static async transcribe(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const meetingId = Number(req.params.id);

      const meeting = await MeetingService.findById(meetingId);
      if (!meeting) {
        return ResponseHelper.notFound(res, 'Meeting not found');
      }

      const hasAccess = await MeetingService.checkAccess(meetingId, userId);
      if (!hasAccess) {
        return ResponseHelper.forbidden(res, 'No permission');
      }

      // 更新转写状态为处理中
      await MeetingService.update(meetingId, {
        transcription_status: TranscriptionStatus.PROCESSING
      });

      // 模拟转写（实际应该异步处理）
      const segments = await TranscriptionService.mockTranscription(
        meetingId,
        meeting.recording_duration || 60
      );

      // 保存转写结果
      await TranscriptionService.saveTranscription(meetingId, segments, {
        audioFormat: 'wav',
        sampleRate: 16000,
        duration: meeting.recording_duration || 60
      });

      // 更新转写状态为完成
      await MeetingService.update(meetingId, {
        transcription_status: TranscriptionStatus.COMPLETED
      });

      ResponseHelper.success(res, { segments }, 'Transcription completed');
    } catch (error: any) {
      logger.error('Transcription error:', error);
      
      // 更新转写状态为失败
      const meetingId = Number(req.params.id);
      await MeetingService.update(meetingId, {
        transcription_status: TranscriptionStatus.FAILED
      });

      ResponseHelper.serverError(res, error.message);
    }
  }

  /**
   * 生成AI摘要
   */
  static async generateSummary(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const meetingId = Number(req.params.id);

      const meeting = await MeetingService.findById(meetingId);
      if (!meeting) {
        return ResponseHelper.notFound(res, 'Meeting not found');
      }

      const hasAccess = await MeetingService.checkAccess(meetingId, userId);
      if (!hasAccess) {
        return ResponseHelper.forbidden(res, 'No permission');
      }

      // 检查转写是否完成
      if (meeting.transcription_status !== TranscriptionStatus.COMPLETED) {
        return ResponseHelper.badRequest(res, 'Transcription not completed');
      }

      // 获取转写文本
      const transcription = await TranscriptionService.getTranscription(meetingId);
      if (!transcription) {
        return ResponseHelper.notFound(res, 'Transcription not found');
      }

      // 更新摘要状态为处理中
      await MeetingService.update(meetingId, {
        summary_status: SummaryStatus.PROCESSING
      });

      // 调用AI生成摘要
      const result = await AIService.generateSummary(transcription.fullText);

      // 保存摘要
      await mysqlPool.query(
        `INSERT INTO meeting_summaries 
         (meeting_id, summary, key_points, decisions, action_items, model_used, prompt_tokens, completion_tokens, generated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
         ON DUPLICATE KEY UPDATE
         summary = VALUES(summary),
         key_points = VALUES(key_points),
         decisions = VALUES(decisions),
         action_items = VALUES(action_items),
         generated_at = NOW()`,
        [
          meetingId,
          result.summary,
          JSON.stringify(result.keyPoints),
          JSON.stringify(result.decisions),
          JSON.stringify(result.actionItems),
          'wenxin',
          result.usage.prompt_tokens,
          result.usage.completion_tokens
        ]
      );

      // 自动创建任务
      if (result.actionItems.length > 0) {
        const tasks = result.actionItems.map((item) => ({
          meeting_id: meetingId,
          title: item.task,
          description: `负责人: ${item.assignee || '未指定'}`,
          priority: (item.priority as any) || 'medium',
          source_type: 'auto' as any
        }));

        await TaskService.batchCreate(tasks);
      }

      // 更新摘要状态为完成
      await MeetingService.update(meetingId, {
        summary_status: SummaryStatus.COMPLETED
      });

      ResponseHelper.success(res, result, 'Summary generated successfully');
    } catch (error: any) {
      logger.error('Generate summary error:', error);

      // 更新摘要状态为失败
      const meetingId = Number(req.params.id);
      await MeetingService.update(meetingId, {
        summary_status: SummaryStatus.FAILED
      });

      ResponseHelper.serverError(res, error.message);
    }
  }
}

export default MeetingController;
