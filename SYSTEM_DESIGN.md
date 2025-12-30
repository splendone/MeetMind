# 智能会议记录系统 - 系统设计文档

## 1. 系统概述

智能会议记录系统是一个基于微信小程序的智能会议管理平台，提供录音转文字、AI摘要生成、任务提取与分配等功能。

### 1.1 核心价值
- **自动化记录**：实时/离线录音转文字，解放双手
- **智能总结**：AI生成会议纪要，提炼核心内容
- **任务管理**：自动提取待办事项，跟踪执行进度
- **协同办公**：云端同步，多人协作，权限管理

## 2. 技术架构

### 2.1 系统架构图
```
┌─────────────────────────────────────────────────────────────┐
│                      微信小程序前端                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │会议管理  │  │录音转写  │  │任务中心  │  │个人中心  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────┬───────────────────────────────┘
                              │ HTTPS/WebSocket
┌─────────────────────────────▼───────────────────────────────┐
│                     Node.js 后端服务                         │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ API Gateway (Express/Koa) - JWT认证 - 参数校验      │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │会议服务  │  │转写服务  │  │AI服务    │  │任务服务  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │存储服务  │  │通知服务  │  │权限服务  │  │日志服务  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────┬───────────────────────────────┘
                              │
┌─────────────────────────────▼───────────────────────────────┐
│                      第三方服务集成                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ 语音识别API  │  │  AI大模型    │  │  对象存储    │     │
│  │ 科大讯飞/腾讯│  │文心一言/通义 │  │ 腾讯云COS/   │     │
│  │   云语音     │  │    千问      │  │  阿里云OSS   │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────▼───────────────────────────────┐
│                      数据存储层                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   MySQL      │  │    Redis     │  │   MongoDB    │     │
│  │  关系数据    │  │   缓存/队列  │  │ 会议记录/日志│     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 技术选型

#### 前端
- **框架**：微信小程序原生框架（可扩展uni-app实现多端）
- **UI组件**：WeUI / Vant Weapp
- **状态管理**：MobX / Pinia（uni-app）
- **录音**：微信RecorderManager API

#### 后端
- **运行时**：Node.js 18+
- **框架**：Express.js（简单高效）
- **语言**：TypeScript（类型安全）
- **认证**：JWT + 微信登录
- **API文档**：Swagger/OpenAPI

#### 数据库
- **关系型**：MySQL 8.0（用户、会议、任务等结构化数据）
- **缓存**：Redis 7.0（会话、临时数据、消息队列）
- **文档型**：MongoDB 6.0（会议转写记录、日志）

#### 第三方服务
- **语音识别**：
  - 腾讯云语音识别（一句话识别、实时语音识别）
  - 科大讯飞（备选）
- **AI大模型**：
  - 文心一言API（百度）
  - 通义千问API（阿里，备选）
  - ChatGPT API（OpenAI，备选）
- **对象存储**：
  - 腾讯云COS（音频文件存储）
  - 阿里云OSS（备选）
- **消息推送**：微信小程序订阅消息

## 3. 数据库设计

### 3.1 MySQL 核心表结构

#### 用户表 (users)
```sql
CREATE TABLE users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  openid VARCHAR(100) UNIQUE NOT NULL COMMENT '微信openid',
  unionid VARCHAR(100) COMMENT '微信unionid',
  nickname VARCHAR(100) COMMENT '昵称',
  avatar_url VARCHAR(255) COMMENT '头像URL',
  phone VARCHAR(20) COMMENT '手机号',
  email VARCHAR(100) COMMENT '邮箱',
  status TINYINT DEFAULT 1 COMMENT '状态: 1-正常 0-禁用',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_openid (openid),
  INDEX idx_phone (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';
```

#### 会议表 (meetings)
```sql
CREATE TABLE meetings (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(200) NOT NULL COMMENT '会议标题',
  description TEXT COMMENT '会议描述',
  creator_id BIGINT NOT NULL COMMENT '创建者ID',
  start_time DATETIME NOT NULL COMMENT '开始时间',
  end_time DATETIME COMMENT '结束时间',
  location VARCHAR(200) COMMENT '会议地点',
  status ENUM('scheduled', 'ongoing', 'completed', 'cancelled') DEFAULT 'scheduled' COMMENT '状态',
  recording_url VARCHAR(500) COMMENT '录音文件URL',
  recording_duration INT COMMENT '录音时长(秒)',
  transcription_status ENUM('pending', 'processing', 'completed', 'failed') DEFAULT 'pending',
  summary_status ENUM('pending', 'processing', 'completed', 'failed') DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_creator (creator_id),
  INDEX idx_start_time (start_time),
  INDEX idx_status (status),
  FOREIGN KEY (creator_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='会议表';
```

#### 参会人员表 (meeting_participants)
```sql
CREATE TABLE meeting_participants (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  meeting_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  role ENUM('host', 'participant', 'observer') DEFAULT 'participant' COMMENT '角色',
  status ENUM('invited', 'accepted', 'rejected', 'attended') DEFAULT 'invited',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_meeting_user (meeting_id, user_id),
  INDEX idx_meeting (meeting_id),
  INDEX idx_user (user_id),
  FOREIGN KEY (meeting_id) REFERENCES meetings(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='参会人员表';
```

#### 会议摘要表 (meeting_summaries)
```sql
CREATE TABLE meeting_summaries (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  meeting_id BIGINT NOT NULL UNIQUE,
  summary TEXT COMMENT 'AI生成的摘要',
  key_points JSON COMMENT '关键要点',
  decisions JSON COMMENT '关键决策',
  model_used VARCHAR(50) COMMENT '使用的AI模型',
  generated_at DATETIME COMMENT '生成时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_meeting (meeting_id),
  FOREIGN KEY (meeting_id) REFERENCES meetings(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='会议摘要表';
```

#### 任务表 (tasks)
```sql
CREATE TABLE tasks (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  meeting_id BIGINT NOT NULL,
  title VARCHAR(200) NOT NULL COMMENT '任务标题',
  description TEXT COMMENT '任务描述',
  assignee_id BIGINT COMMENT '负责人ID',
  priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
  status ENUM('pending', 'in_progress', 'completed', 'cancelled') DEFAULT 'pending',
  due_date DATETIME COMMENT '截止日期',
  completed_at DATETIME COMMENT '完成时间',
  source_type ENUM('auto', 'manual') DEFAULT 'auto' COMMENT '来源: auto-AI提取 manual-手动创建',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_meeting (meeting_id),
  INDEX idx_assignee (assignee_id),
  INDEX idx_status (status),
  INDEX idx_due_date (due_date),
  FOREIGN KEY (meeting_id) REFERENCES meetings(id) ON DELETE CASCADE,
  FOREIGN KEY (assignee_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='任务表';
```

#### 分享记录表 (share_records)
```sql
CREATE TABLE share_records (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  meeting_id BIGINT NOT NULL,
  share_code VARCHAR(32) UNIQUE NOT NULL COMMENT '分享码',
  creator_id BIGINT NOT NULL,
  permission ENUM('view', 'edit') DEFAULT 'view',
  expire_time DATETIME COMMENT '过期时间',
  access_count INT DEFAULT 0 COMMENT '访问次数',
  status TINYINT DEFAULT 1 COMMENT '状态: 1-有效 0-失效',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_meeting (meeting_id),
  INDEX idx_share_code (share_code),
  FOREIGN KEY (meeting_id) REFERENCES meetings(id) ON DELETE CASCADE,
  FOREIGN KEY (creator_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='分享记录表';
```

### 3.2 MongoDB 文档结构

#### 会议转写记录 (transcriptions)
```javascript
{
  _id: ObjectId,
  meetingId: Number,
  segments: [
    {
      text: String,          // 转写文本
      startTime: Number,     // 开始时间(秒)
      endTime: Number,       // 结束时间(秒)
      speaker: String,       // 说话人(可选)
      confidence: Number     // 置信度
    }
  ],
  fullText: String,          // 完整文本
  provider: String,          // 服务提供商: tencent/iflytek
  metadata: {
    audioFormat: String,
    sampleRate: Number,
    duration: Number
  },
  createdAt: Date,
  updatedAt: Date
}
```

#### 系统日志 (logs)
```javascript
{
  _id: ObjectId,
  level: String,             // info/warn/error
  module: String,            // 模块名
  action: String,            // 操作
  userId: Number,
  meetingId: Number,
  message: String,
  details: Object,
  ip: String,
  userAgent: String,
  timestamp: Date
}
```

### 3.3 Redis 缓存结构

```
# 用户会话
session:{userId} -> {token, openid, ...}
TTL: 7天

# 会议缓存
meeting:{meetingId} -> {会议详情JSON}
TTL: 1小时

# 转写任务队列
queue:transcription -> [meetingId1, meetingId2, ...]

# AI摘要任务队列
queue:summary -> [meetingId1, meetingId2, ...]

# 限流
ratelimit:{userId}:{api} -> 访问次数
TTL: 1分钟

# 临时分享token
share:temp:{token} -> {meetingId, permission}
TTL: 24小时
```

## 4. API设计

### 4.1 接口规范

#### 请求格式
```
POST /api/v1/{resource}
Headers:
  Authorization: Bearer {JWT_TOKEN}
  Content-Type: application/json
Body:
  {
    "data": {...}
  }
```

#### 响应格式
```json
{
  "code": 0,
  "message": "success",
  "data": {...},
  "timestamp": 1234567890
}
```

### 4.2 核心接口列表

#### 用户模块
- `POST /api/v1/auth/login` - 微信登录
- `POST /api/v1/auth/refresh` - 刷新token
- `GET /api/v1/users/profile` - 获取个人信息
- `PUT /api/v1/users/profile` - 更新个人信息

#### 会议模块
- `POST /api/v1/meetings` - 创建会议
- `GET /api/v1/meetings` - 会议列表
- `GET /api/v1/meetings/:id` - 会议详情
- `PUT /api/v1/meetings/:id` - 更新会议
- `DELETE /api/v1/meetings/:id` - 删除会议
- `POST /api/v1/meetings/:id/participants` - 添加参会人
- `DELETE /api/v1/meetings/:id/participants/:userId` - 移除参会人
- `POST /api/v1/meetings/:id/start` - 开始会议
- `POST /api/v1/meetings/:id/end` - 结束会议

#### 录音转写模块
- `POST /api/v1/recordings/upload` - 上传录音
- `POST /api/v1/transcriptions` - 创建转写任务
- `GET /api/v1/transcriptions/:meetingId` - 获取转写结果
- `GET /api/v1/transcriptions/:meetingId/status` - 转写状态

#### AI摘要模块
- `POST /api/v1/summaries` - 生成摘要
- `GET /api/v1/summaries/:meetingId` - 获取摘要
- `PUT /api/v1/summaries/:meetingId` - 更新摘要

#### 任务模块
- `POST /api/v1/tasks` - 创建任务
- `GET /api/v1/tasks` - 任务列表
- `GET /api/v1/tasks/:id` - 任务详情
- `PUT /api/v1/tasks/:id` - 更新任务
- `DELETE /api/v1/tasks/:id` - 删除任务
- `POST /api/v1/tasks/:id/complete` - 完成任务

#### 分享模块
- `POST /api/v1/shares` - 创建分享
- `GET /api/v1/shares/:code` - 获取分享内容
- `DELETE /api/v1/shares/:id` - 取消分享

## 5. 核心功能流程

### 5.1 会议记录流程
```
1. 用户创建会议 → 2. 添加参会人员 → 3. 开始会议(开始录音)
   ↓
4. 实时/结束后上传录音 → 5. 异步转写任务 → 6. 转写完成
   ↓
7. 触发AI摘要生成 → 8. 提取任务/决策 → 9. 发送通知
   ↓
10. 任务分配 → 11. 进度跟踪 → 12. 会议归档
```

### 5.2 录音转写流程
```
微信小程序录音 → 上传到云存储(COS) → 获取URL
   ↓
创建转写任务 → 加入Redis队列 → Worker异步处理
   ↓
调用腾讯云ASR API → 分段转写 → 合并结果
   ↓
存储到MongoDB → 更新状态 → 触发摘要生成
```

### 5.3 AI摘要生成流程
```
获取转写文本 → 构建Prompt → 调用文心一言API
   ↓
{
  "摘要": "本次会议讨论了...",
  "关键决策": ["决定采用方案A", "预算批准100万"],
  "待办事项": [
    {"任务": "完成需求文档", "负责人": "张三", "截止日期": "2024-01-15"}
  ],
  "行动项": ["下周一提交方案", "周三组织技术评审"]
}
   ↓
解析JSON → 存储摘要 → 自动创建任务 → 发送通知
```

## 6. 安全设计

### 6.1 认证授权
- **微信登录**：使用微信code换取openid
- **JWT Token**：有效期7天，refresh token 30天
- **权限控制**：RBAC模型（创建者、参与者、观察者）

### 6.2 数据安全
- **敏感数据加密**：AES-256加密存储
- **传输加密**：HTTPS/TLS 1.3
- **录音文件**：私有存储桶，签名URL访问
- **数据备份**：每日自动备份，保留7天

### 6.3 接口安全
- **参数校验**：Joi/Yup验证
- **SQL注入防护**：参数化查询
- **XSS防护**：输入过滤，输出转义
- **限流**：Redis实现滑动窗口限流
- **日志审计**：操作日志记录

## 7. 性能优化

### 7.1 缓存策略
- **Redis缓存**：热点数据缓存
- **CDN加速**：静态资源、音频文件
- **数据库索引**：查询字段建立索引

### 7.2 异步处理
- **消息队列**：转写、摘要任务异步处理
- **Worker进程**：独立的任务处理进程
- **批量操作**：批量插入、更新

### 7.3 监控告警
- **性能监控**：响应时间、QPS
- **错误监控**：异常日志、错误率
- **资源监控**：CPU、内存、磁盘
- **告警通知**：钉钉/企业微信机器人

## 8. 部署方案

### 8.1 开发环境
- Docker Compose本地开发
- MySQL + Redis + MongoDB容器化

### 8.2 生产环境
- **服务器**：阿里云ECS / 腾讯云CVM
- **容器编排**：Docker + PM2 / Kubernetes
- **负载均衡**：Nginx
- **数据库**：云数据库MySQL/Redis/MongoDB
- **对象存储**：腾讯云COS
- **域名**：HTTPS证书

## 9. 成本估算

### 9.1 月度成本（1000活跃用户）
- **服务器**：¥200-500（2核4G）
- **数据库**：¥300-800（云数据库）
- **对象存储**：¥50-200（50GB存储+流量）
- **语音识别**：¥500-2000（按时长计费）
- **AI大模型**：¥300-1500（按token计费）
- **总计**：¥1350-5000/月

### 9.2 成本优化建议
- 使用腾讯云免费额度
- 录音文件定期清理
- 缓存常用数据减少API调用
- 使用开源模型降低成本

## 10. 后续扩展

### 10.1 功能扩展
- **多语言支持**：中英文切换
- **会议直播**：实时字幕
- **智能问答**：基于会议内容的问答
- **数据分析**：会议统计、参与度分析
- **集成日历**：同步到企业微信/钉钉日历

### 10.2 技术升级
- **微服务化**：拆分为独立服务
- **GraphQL**：统一数据查询接口
- **WebSocket**：实时消息推送
- **AI优化**：使用更先进的模型
