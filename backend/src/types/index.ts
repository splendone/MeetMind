// 通用类型定义

export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data?: T;
  timestamp: number;
}

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface PaginatedResponse<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// 用户相关类型
export interface User {
  id: number;
  openid: string;
  unionid?: string;
  nickname?: string;
  avatar_url?: string;
  phone?: string;
  email?: string;
  status: number;
  created_at: Date;
  updated_at: Date;
}

export interface JWTPayload {
  userId: number;
  openid: string;
  iat?: number;
  exp?: number;
}

// 会议相关类型
export enum MeetingStatus {
  SCHEDULED = 'scheduled',
  ONGOING = 'ongoing',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

export enum TranscriptionStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed'
}

export enum SummaryStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed'
}

export interface Meeting {
  id: number;
  title: string;
  description?: string;
  creator_id: number;
  start_time: Date;
  end_time?: Date;
  actual_start_time?: Date;
  actual_end_time?: Date;
  location?: string;
  status: MeetingStatus;
  recording_url?: string;
  recording_duration?: number;
  transcription_status: TranscriptionStatus;
  summary_status: SummaryStatus;
  created_at: Date;
  updated_at: Date;
}

export interface CreateMeetingDto {
  title: string;
  description?: string;
  start_time: string;
  end_time?: string;
  location?: string;
  participants?: number[];
}

// 参会人员类型
export enum ParticipantRole {
  HOST = 'host',
  PARTICIPANT = 'participant',
  OBSERVER = 'observer'
}

export enum ParticipantStatus {
  INVITED = 'invited',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  ATTENDED = 'attended'
}

export interface MeetingParticipant {
  id: number;
  meeting_id: number;
  user_id: number;
  role: ParticipantRole;
  status: ParticipantStatus;
  remark?: string;
  created_at: Date;
  updated_at: Date;
}

// 转写相关类型
export interface TranscriptionSegment {
  text: string;
  startTime: number;
  endTime: number;
  speaker?: string;
  confidence?: number;
}

export interface Transcription {
  meetingId: number;
  segments: TranscriptionSegment[];
  fullText: string;
  provider: string;
  metadata: {
    audioFormat: string;
    sampleRate: number;
    duration: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

// 摘要相关类型
export interface MeetingSummary {
  id: number;
  meeting_id: number;
  summary: string;
  key_points: string[];
  decisions: string[];
  action_items: ActionItem[];
  model_used: string;
  prompt_tokens?: number;
  completion_tokens?: number;
  generated_at?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface ActionItem {
  task: string;
  assignee?: string;
  deadline?: string;
  priority?: string;
}

// 任务相关类型
export enum TaskPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent'
}

export enum TaskStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

export enum TaskSourceType {
  AUTO = 'auto',
  MANUAL = 'manual'
}

export interface Task {
  id: number;
  meeting_id: number;
  title: string;
  description?: string;
  assignee_id?: number;
  assigner_id?: number;
  priority: TaskPriority;
  status: TaskStatus;
  due_date?: Date;
  completed_at?: Date;
  source_type: TaskSourceType;
  progress: number;
  created_at: Date;
  updated_at: Date;
}

export interface CreateTaskDto {
  meeting_id: number;
  title: string;
  description?: string;
  assignee_id?: number;
  priority?: TaskPriority;
  due_date?: string;
  source_type?: TaskSourceType;
}

// 分享相关类型
export enum SharePermission {
  VIEW = 'view',
  EDIT = 'edit'
}

export interface ShareRecord {
  id: number;
  meeting_id: number;
  share_code: string;
  creator_id: number;
  permission: SharePermission;
  password?: string;
  expire_time?: Date;
  access_count: number;
  max_access_count?: number;
  status: number;
  created_at: Date;
  updated_at: Date;
}

// 通知类型
export enum NotificationType {
  MEETING = 'meeting',
  TASK = 'task',
  COMMENT = 'comment',
  SYSTEM = 'system'
}

export interface Notification {
  id: number;
  user_id: number;
  type: NotificationType;
  title: string;
  content?: string;
  related_id?: number;
  is_read: number;
  created_at: Date;
  updated_at: Date;
}

// 微信登录相关
export interface WxLoginResponse {
  openid: string;
  session_key: string;
  unionid?: string;
  errcode?: number;
  errmsg?: string;
}

// Express Request 扩展
declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}
