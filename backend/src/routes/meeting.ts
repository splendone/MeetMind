import { Router } from 'express';
import MeetingController from '../controllers/meetingController';
import { authenticate } from '../middlewares/auth';
import { validate, meetingSchemas } from '../utils/validator';

const router = Router();

// 所有会议路由都需要认证
router.use(authenticate);

/**
 * @route POST /api/v1/meetings
 * @desc 创建会议
 * @access Private
 */
router.post('/', validate(meetingSchemas.create), MeetingController.create);

/**
 * @route GET /api/v1/meetings
 * @desc 获取会议列表
 * @access Private
 */
router.get('/', MeetingController.list);

/**
 * @route GET /api/v1/meetings/:id
 * @desc 获取会议详情
 * @access Private
 */
router.get('/:id', MeetingController.getDetail);

/**
 * @route PUT /api/v1/meetings/:id
 * @desc 更新会议
 * @access Private
 */
router.put('/:id', validate(meetingSchemas.update), MeetingController.update);

/**
 * @route DELETE /api/v1/meetings/:id
 * @desc 删除会议
 * @access Private
 */
router.delete('/:id', MeetingController.delete);

/**
 * @route POST /api/v1/meetings/:id/start
 * @desc 开始会议
 * @access Private
 */
router.post('/:id/start', MeetingController.start);

/**
 * @route POST /api/v1/meetings/:id/end
 * @desc 结束会议
 * @access Private
 */
router.post('/:id/end', MeetingController.end);

/**
 * @route POST /api/v1/meetings/:id/transcribe
 * @desc 转写会议录音
 * @access Private
 */
router.post('/:id/transcribe', MeetingController.transcribe);

/**
 * @route POST /api/v1/meetings/:id/summary
 * @desc 生成会议摘要
 * @access Private
 */
router.post('/:id/summary', MeetingController.generateSummary);

export default router;
