import Joi from 'joi';

// 通用验证规则
export const commonSchemas = {
  id: Joi.number().integer().positive().required(),
  page: Joi.number().integer().min(1).default(1),
  pageSize: Joi.number().integer().min(1).max(100).default(10),
  status: Joi.number().valid(0, 1)
};

// 用户验证
export const userSchemas = {
  login: Joi.object({
    code: Joi.string().required()
  }),
  updateProfile: Joi.object({
    nickname: Joi.string().max(100),
    phone: Joi.string().pattern(/^1[3-9]\d{9}$/),
    email: Joi.string().email()
  })
};

// 会议验证
export const meetingSchemas = {
  create: Joi.object({
    title: Joi.string().max(200).required(),
    description: Joi.string().allow(''),
    start_time: Joi.date().iso().required(),
    end_time: Joi.date().iso().min(Joi.ref('start_time')),
    location: Joi.string().max(200).allow(''),
    participants: Joi.array().items(Joi.number().integer().positive())
  }),
  update: Joi.object({
    title: Joi.string().max(200),
    description: Joi.string().allow(''),
    start_time: Joi.date().iso(),
    end_time: Joi.date().iso(),
    location: Joi.string().max(200).allow(''),
    status: Joi.string().valid('scheduled', 'ongoing', 'completed', 'cancelled')
  }),
  list: Joi.object({
    page: commonSchemas.page,
    pageSize: commonSchemas.pageSize,
    status: Joi.string().valid('scheduled', 'ongoing', 'completed', 'cancelled'),
    startDate: Joi.date().iso(),
    endDate: Joi.date().iso()
  })
};

// 任务验证
export const taskSchemas = {
  create: Joi.object({
    meeting_id: Joi.number().integer().positive().required(),
    title: Joi.string().max(200).required(),
    description: Joi.string().allow(''),
    assignee_id: Joi.number().integer().positive(),
    priority: Joi.string().valid('low', 'medium', 'high', 'urgent').default('medium'),
    due_date: Joi.date().iso(),
    source_type: Joi.string().valid('auto', 'manual').default('manual')
  }),
  update: Joi.object({
    title: Joi.string().max(200),
    description: Joi.string().allow(''),
    assignee_id: Joi.number().integer().positive().allow(null),
    priority: Joi.string().valid('low', 'medium', 'high', 'urgent'),
    status: Joi.string().valid('pending', 'in_progress', 'completed', 'cancelled'),
    due_date: Joi.date().iso().allow(null),
    progress: Joi.number().integer().min(0).max(100)
  }),
  list: Joi.object({
    page: commonSchemas.page,
    pageSize: commonSchemas.pageSize,
    meeting_id: Joi.number().integer().positive(),
    assignee_id: Joi.number().integer().positive(),
    status: Joi.string().valid('pending', 'in_progress', 'completed', 'cancelled'),
    priority: Joi.string().valid('low', 'medium', 'high', 'urgent')
  })
};

// 分享验证
export const shareSchemas = {
  create: Joi.object({
    meeting_id: Joi.number().integer().positive().required(),
    permission: Joi.string().valid('view', 'edit').default('view'),
    password: Joi.string().max(20),
    expire_time: Joi.date().iso(),
    max_access_count: Joi.number().integer().positive()
  })
};

/**
 * 验证中间件工厂函数
 */
export function validate(schema: Joi.ObjectSchema) {
  return (req: any, res: any, next: any) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const errors = error.details.map((detail) => detail.message);
      return res.status(400).json({
        code: 400,
        message: 'Validation failed',
        data: { errors },
        timestamp: Date.now()
      });
    }

    req.body = value;
    next();
  };
}

export default validate;
