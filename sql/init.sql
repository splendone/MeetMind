-- 智能会议记录系统数据库初始化脚本
-- 创建数据库
CREATE DATABASE IF NOT EXISTS meeting_recorder DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE meeting_recorder;

-- 用户表
CREATE TABLE IF NOT EXISTS users (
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
  INDEX idx_phone (phone),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- 会议表
CREATE TABLE IF NOT EXISTS meetings (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(200) NOT NULL COMMENT '会议标题',
  description TEXT COMMENT '会议描述',
  creator_id BIGINT NOT NULL COMMENT '创建者ID',
  start_time DATETIME NOT NULL COMMENT '开始时间',
  end_time DATETIME COMMENT '结束时间',
  actual_start_time DATETIME COMMENT '实际开始时间',
  actual_end_time DATETIME COMMENT '实际结束时间',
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
  INDEX idx_created_at (created_at),
  FOREIGN KEY (creator_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会议表';

-- 参会人员表
CREATE TABLE IF NOT EXISTS meeting_participants (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  meeting_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  role ENUM('host', 'participant', 'observer') DEFAULT 'participant' COMMENT '角色',
  status ENUM('invited', 'accepted', 'rejected', 'attended') DEFAULT 'invited',
  remark VARCHAR(200) COMMENT '备注',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_meeting_user (meeting_id, user_id),
  INDEX idx_meeting (meeting_id),
  INDEX idx_user (user_id),
  INDEX idx_status (status),
  FOREIGN KEY (meeting_id) REFERENCES meetings(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='参会人员表';

-- 会议摘要表
CREATE TABLE IF NOT EXISTS meeting_summaries (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  meeting_id BIGINT NOT NULL UNIQUE,
  summary TEXT COMMENT 'AI生成的摘要',
  key_points JSON COMMENT '关键要点',
  decisions JSON COMMENT '关键决策',
  action_items JSON COMMENT '行动项',
  model_used VARCHAR(50) COMMENT '使用的AI模型',
  prompt_tokens INT COMMENT 'Prompt消耗的token数',
  completion_tokens INT COMMENT 'Completion消耗的token数',
  generated_at DATETIME COMMENT '生成时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_meeting (meeting_id),
  INDEX idx_generated_at (generated_at),
  FOREIGN KEY (meeting_id) REFERENCES meetings(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会议摘要表';

-- 任务表
CREATE TABLE IF NOT EXISTS tasks (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  meeting_id BIGINT NOT NULL,
  title VARCHAR(200) NOT NULL COMMENT '任务标题',
  description TEXT COMMENT '任务描述',
  assignee_id BIGINT COMMENT '负责人ID',
  assigner_id BIGINT COMMENT '分配人ID',
  priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
  status ENUM('pending', 'in_progress', 'completed', 'cancelled') DEFAULT 'pending',
  due_date DATETIME COMMENT '截止日期',
  completed_at DATETIME COMMENT '完成时间',
  source_type ENUM('auto', 'manual') DEFAULT 'auto' COMMENT '来源: auto-AI提取 manual-手动创建',
  progress INT DEFAULT 0 COMMENT '进度百分比 0-100',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_meeting (meeting_id),
  INDEX idx_assignee (assignee_id),
  INDEX idx_assigner (assigner_id),
  INDEX idx_status (status),
  INDEX idx_due_date (due_date),
  INDEX idx_created_at (created_at),
  FOREIGN KEY (meeting_id) REFERENCES meetings(id) ON DELETE CASCADE,
  FOREIGN KEY (assignee_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (assigner_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='任务表';

-- 任务评论表
CREATE TABLE IF NOT EXISTS task_comments (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  task_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  content TEXT NOT NULL COMMENT '评论内容',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_task (task_id),
  INDEX idx_user (user_id),
  INDEX idx_created_at (created_at),
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='任务评论表';

-- 分享记录表
CREATE TABLE IF NOT EXISTS share_records (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  meeting_id BIGINT NOT NULL,
  share_code VARCHAR(32) UNIQUE NOT NULL COMMENT '分享码',
  creator_id BIGINT NOT NULL,
  permission ENUM('view', 'edit') DEFAULT 'view',
  password VARCHAR(20) COMMENT '访问密码',
  expire_time DATETIME COMMENT '过期时间',
  access_count INT DEFAULT 0 COMMENT '访问次数',
  max_access_count INT COMMENT '最大访问次数',
  status TINYINT DEFAULT 1 COMMENT '状态: 1-有效 0-失效',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_meeting (meeting_id),
  INDEX idx_share_code (share_code),
  INDEX idx_creator (creator_id),
  INDEX idx_status (status),
  FOREIGN KEY (meeting_id) REFERENCES meetings(id) ON DELETE CASCADE,
  FOREIGN KEY (creator_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='分享记录表';

-- 通知消息表
CREATE TABLE IF NOT EXISTS notifications (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL COMMENT '接收者ID',
  type ENUM('meeting', 'task', 'comment', 'system') DEFAULT 'system' COMMENT '通知类型',
  title VARCHAR(200) NOT NULL COMMENT '标题',
  content TEXT COMMENT '内容',
  related_id BIGINT COMMENT '关联ID(会议ID或任务ID)',
  is_read TINYINT DEFAULT 0 COMMENT '是否已读: 1-是 0-否',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_user (user_id),
  INDEX idx_type (type),
  INDEX idx_is_read (is_read),
  INDEX idx_created_at (created_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='通知消息表';

-- 创建初始管理员用户
INSERT INTO users (openid, nickname, avatar_url, status) VALUES 
('admin_openid_test', '系统管理员', 'https://via.placeholder.com/150', 1)
ON DUPLICATE KEY UPDATE openid=openid;
