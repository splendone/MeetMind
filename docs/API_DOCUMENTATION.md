# API接口文档

## 基本信息

- **Base URL**: `http://your-domain.com/api/v1`
- **认证方式**: Bearer Token (JWT)
- **请求格式**: JSON
- **响应格式**: JSON

## 通用响应格式

### 成功响应
```json
{
  "code": 0,
  "message": "success",
  "data": {
    // 响应数据
  },
  "timestamp": 1640000000000
}
```

### 错误响应
```json
{
  "code": 400,
  "message": "错误信息",
  "timestamp": 1640000000000
}
```

### 常见错误码

| 错误码 | 说明 |
|--------|------|
| 0 | 成功 |
| 400 | 请求参数错误 |
| 401 | 未授权/Token失效 |
| 403 | 无权限访问 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

---

## 认证接口

### 1. 微信登录

**接口**: `POST /auth/login`

**描述**: 通过微信code换取用户token

**请求参数**:
```json
{
  "code": "微信登录code"
}
```

**成功响应**:
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "user": {
      "id": 1,
      "nickname": "用户昵称",
      "avatar_url": "头像URL",
      "phone": "手机号",
      "email": "邮箱"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### 2. 刷新Token

**接口**: `POST /auth/refresh`

**描述**: 使用refreshToken获取新的accessToken

**请求参数**:
```json
{
  "refreshToken": "refresh_token字符串"
}
```

**成功响应**:
```json
{
  "code": 0,
  "data": {
    "accessToken": "new_access_token"
  }
}
```

---

## 用户接口

### 1. 获取个人信息

**接口**: `GET /users/profile`

**描述**: 获取当前登录用户信息

**请求头**:
```
Authorization: Bearer {access_token}
```

**成功响应**:
```json
{
  "code": 0,
  "data": {
    "id": 1,
    "nickname": "用户昵称",
    "avatar_url": "头像URL",
    "phone": "13800138000",
    "email": "user@example.com",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

---

### 2. 更新个人信息

**接口**: `PUT /users/profile`

**描述**: 更新当前用户信息

**请求头**:
```
Authorization: Bearer {access_token}
```

**请求参数**:
```json
{
  "nickname": "新昵称",
  "phone": "13800138000",
  "email": "newemail@example.com"
}
```

**成功响应**:
```json
{
  "code": 0,
  "data": {
    "id": 1,
    "nickname": "新昵称",
    "avatar_url": "头像URL",
    "phone": "13800138000",
    "email": "newemail@example.com"
  }
}
```

---

## 会议接口

### 1. 创建会议

**接口**: `POST /meetings`

**描述**: 创建新会议

**请求头**:
```
Authorization: Bearer {access_token}
```

**请求参数**:
```json
{
  "title": "项目讨论会",
  "description": "讨论Q1项目计划",
  "start_time": "2024-01-15T10:00:00Z",
  "end_time": "2024-01-15T12:00:00Z",
  "location": "会议室A",
  "participants": [2, 3, 4]
}
```

**字段说明**:
- `title`: 会议标题(必填,最长200字符)
- `description`: 会议描述(可选)
- `start_time`: 开始时间(必填,ISO 8601格式)
- `end_time`: 结束时间(可选,需晚于开始时间)
- `location`: 会议地点(可选,最长200字符)
- `participants`: 参会人员ID数组(可选)

**成功响应**:
```json
{
  "code": 0,
  "message": "Meeting created successfully",
  "data": {
    "id": 1,
    "title": "项目讨论会",
    "description": "讨论Q1项目计划",
    "creator_id": 1,
    "start_time": "2024-01-15T10:00:00.000Z",
    "end_time": "2024-01-15T12:00:00.000Z",
    "location": "会议室A",
    "status": "scheduled",
    "transcription_status": "pending",
    "summary_status": "pending",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

---

### 2. 获取会议列表

**接口**: `GET /meetings`

**描述**: 获取当前用户参与的会议列表

**请求头**:
```
Authorization: Bearer {access_token}
```

**查询参数**:
```
page=1              // 页码(默认1)
pageSize=10         // 每页数量(默认10,最大100)
status=scheduled    // 会议状态(可选: scheduled/ongoing/completed/cancelled)
startDate=2024-01-01T00:00:00Z  // 开始日期(可选)
endDate=2024-01-31T23:59:59Z    // 结束日期(可选)
```

**成功响应**:
```json
{
  "code": 0,
  "data": {
    "list": [
      {
        "id": 1,
        "title": "项目讨论会",
        "start_time": "2024-01-15T10:00:00.000Z",
        "status": "scheduled"
      }
    ],
    "total": 100,
    "page": 1,
    "pageSize": 10,
    "totalPages": 10
  }
}
```

---

### 3. 获取会议详情

**接口**: `GET /meetings/:id`

**描述**: 获取指定会议的详细信息

**请求头**:
```
Authorization: Bearer {access_token}
```

**路径参数**:
- `id`: 会议ID

**成功响应**:
```json
{
  "code": 0,
  "data": {
    "id": 1,
    "title": "项目讨论会",
    "description": "讨论Q1项目计划",
    "creator_id": 1,
    "start_time": "2024-01-15T10:00:00.000Z",
    "end_time": "2024-01-15T12:00:00.000Z",
    "status": "completed",
    "transcription_status": "completed",
    "summary_status": "completed",
    "participants": [
      {
        "id": 1,
        "user_id": 1,
        "role": "host",
        "status": "attended",
        "nickname": "张三",
        "avatar_url": "头像URL"
      }
    ],
    "transcription": {
      "fullText": "完整转写文本...",
      "segments": [
        {
          "text": "大家好",
          "startTime": 0,
          "endTime": 2,
          "speaker": "Speaker1",
          "confidence": 0.95
        }
      ]
    },
    "summary": {
      "summary": "会议摘要内容",
      "key_points": ["要点1", "要点2"],
      "decisions": ["决策1"],
      "action_items": [
        {
          "task": "任务描述",
          "assignee": "负责人",
          "deadline": "截止日期"
        }
      ]
    }
  }
}
```

---

### 4. 更新会议

**接口**: `PUT /meetings/:id`

**描述**: 更新会议信息(仅创建者可操作)

**请求头**:
```
Authorization: Bearer {access_token}
```

**请求参数**:
```json
{
  "title": "新的会议标题",
  "description": "新的描述",
  "status": "completed"
}
```

---

### 5. 删除会议

**接口**: `DELETE /meetings/:id`

**描述**: 删除会议(仅创建者可操作)

**请求头**:
```
Authorization: Bearer {access_token}
```

---

### 6. 开始会议

**接口**: `POST /meetings/:id/start`

**描述**: 标记会议为进行中状态

**请求头**:
```
Authorization: Bearer {access_token}
```

**成功响应**:
```json
{
  "code": 0,
  "message": "Meeting started",
  "data": {
    "id": 1,
    "status": "ongoing",
    "actual_start_time": "2024-01-15T10:05:00.000Z"
  }
}
```

---

### 7. 结束会议

**接口**: `POST /meetings/:id/end`

**描述**: 标记会议为已结束状态

**请求头**:
```
Authorization: Bearer {access_token}
```

---

### 8. 转写会议录音

**接口**: `POST /meetings/:id/transcribe`

**描述**: 创建录音转写任务

**请求头**:
```
Authorization: Bearer {access_token}
```

**成功响应**:
```json
{
  "code": 0,
  "message": "Transcription completed",
  "data": {
    "segments": [
      {
        "text": "转写文本",
        "startTime": 0,
        "endTime": 5,
        "speaker": "Speaker1",
        "confidence": 0.95
      }
    ]
  }
}
```

---

### 9. 生成会议摘要

**接口**: `POST /meetings/:id/summary`

**描述**: 使用AI生成会议摘要

**请求头**:
```
Authorization: Bearer {access_token}
```

**前置条件**: 会议转写必须已完成

**成功响应**:
```json
{
  "code": 0,
  "message": "Summary generated successfully",
  "data": {
    "summary": "会议摘要内容...",
    "keyPoints": ["关键要点1", "关键要点2"],
    "decisions": ["重要决策1"],
    "actionItems": [
      {
        "task": "完成需求文档",
        "assignee": "张三",
        "deadline": "2024-01-20",
        "priority": "high"
      }
    ],
    "usage": {
      "prompt_tokens": 500,
      "completion_tokens": 300
    }
  }
}
```

---

## 任务接口

### 1. 创建任务

**接口**: `POST /tasks`

**描述**: 创建新任务

**请求头**:
```
Authorization: Bearer {access_token}
```

**请求参数**:
```json
{
  "meeting_id": 1,
  "title": "完成需求文档",
  "description": "详细描述功能需求",
  "assignee_id": 2,
  "priority": "high",
  "due_date": "2024-01-20T18:00:00Z",
  "source_type": "manual"
}
```

**字段说明**:
- `meeting_id`: 关联的会议ID(必填)
- `title`: 任务标题(必填,最长200字符)
- `description`: 任务描述(可选)
- `assignee_id`: 负责人ID(可选)
- `priority`: 优先级(可选: low/medium/high/urgent,默认medium)
- `due_date`: 截止日期(可选,ISO 8601格式)
- `source_type`: 来源类型(可选: auto/manual,默认manual)

---

### 2. 获取任务列表

**接口**: `GET /tasks`

**描述**: 获取任务列表

**请求头**:
```
Authorization: Bearer {access_token}
```

**查询参数**:
```
page=1              // 页码
pageSize=10         // 每页数量
meeting_id=1        // 会议ID(可选)
assignee_id=2       // 负责人ID(可选)
status=pending      // 状态(可选: pending/in_progress/completed/cancelled)
priority=high       // 优先级(可选: low/medium/high/urgent)
```

**成功响应**:
```json
{
  "code": 0,
  "data": {
    "list": [
      {
        "id": 1,
        "meeting_id": 1,
        "title": "完成需求文档",
        "assignee_id": 2,
        "priority": "high",
        "status": "pending",
        "due_date": "2024-01-20T18:00:00.000Z",
        "progress": 0,
        "created_at": "2024-01-01T00:00:00.000Z"
      }
    ],
    "total": 50,
    "page": 1,
    "pageSize": 10,
    "totalPages": 5
  }
}
```

---

### 3. 获取任务详情

**接口**: `GET /tasks/:id`

**描述**: 获取任务详细信息

**请求头**:
```
Authorization: Bearer {access_token}
```

---

### 4. 更新任务

**接口**: `PUT /tasks/:id`

**描述**: 更新任务信息

**请求头**:
```
Authorization: Bearer {access_token}
```

**请求参数**:
```json
{
  "title": "新标题",
  "status": "in_progress",
  "progress": 50,
  "assignee_id": 3
}
```

---

### 5. 删除任务

**接口**: `DELETE /tasks/:id`

**描述**: 删除任务

**请求头**:
```
Authorization: Bearer {access_token}
```

---

### 6. 完成任务

**接口**: `POST /tasks/:id/complete`

**描述**: 将任务标记为已完成

**请求头**:
```
Authorization: Bearer {access_token}
```

**成功响应**:
```json
{
  "code": 0,
  "message": "Task completed",
  "data": {
    "id": 1,
    "status": "completed",
    "progress": 100,
    "completed_at": "2024-01-20T10:00:00.000Z"
  }
}
```

---

## 状态枚举值

### 会议状态 (status)
- `scheduled`: 待开始
- `ongoing`: 进行中
- `completed`: 已结束
- `cancelled`: 已取消

### 转写状态 (transcription_status)
- `pending`: 待转写
- `processing`: 转写中
- `completed`: 已完成
- `failed`: 转写失败

### 摘要状态 (summary_status)
- `pending`: 待生成
- `processing`: 生成中
- `completed`: 已完成
- `failed`: 生成失败

### 任务状态 (status)
- `pending`: 待处理
- `in_progress`: 进行中
- `completed`: 已完成
- `cancelled`: 已取消

### 任务优先级 (priority)
- `low`: 低
- `medium`: 中
- `high`: 高
- `urgent`: 紧急

### 参会角色 (role)
- `host`: 主持人
- `participant`: 参与者
- `observer`: 观察者

---

## 错误处理示例

### 参数验证错误
```json
{
  "code": 400,
  "message": "Validation failed",
  "data": {
    "errors": [
      "\"title\" is required",
      "\"start_time\" must be a valid date"
    ]
  }
}
```

### 未授权
```json
{
  "code": 401,
  "message": "Invalid or expired token"
}
```

### 无权限
```json
{
  "code": 403,
  "message": "Only creator can update meeting"
}
```

### 资源不存在
```json
{
  "code": 404,
  "message": "Meeting not found"
}
```

---

## 限流说明

- 默认限制: 100次/分钟
- 超出限制返回: `429 Too Many Requests`
- 使用Redis滑动窗口算法实现

---

## 开发调试

### 使用curl测试

**登录**:
```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"code": "wx_code_here"}'
```

**获取会议列表**:
```bash
curl http://localhost:3000/api/v1/meetings?page=1&pageSize=10 \
  -H "Authorization: Bearer your_access_token"
```

**创建会议**:
```bash
curl -X POST http://localhost:3000/api/v1/meetings \
  -H "Authorization: Bearer your_access_token" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "测试会议",
    "start_time": "2024-01-15T10:00:00Z",
    "participants": [2, 3]
  }'
```

---

## 版本历史

### v1.0.0 (2024-01-01)
- 初始版本发布
- 实现核心功能API
- 支持会议管理、任务管理
- 集成AI转写和摘要功能
