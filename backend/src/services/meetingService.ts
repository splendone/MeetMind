import { mysqlPool } from '../config/database';
import { Meeting, CreateMeetingDto, MeetingStatus, ParticipantRole } from '../types';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export class MeetingService {
  /**
   * 创建会议
   */
  static async create(creatorId: number, data: CreateMeetingDto): Promise<Meeting> {
    const connection = await mysqlPool.getConnection();
    
    try {
      await connection.beginTransaction();

      // 插入会议记录
      const [result] = await connection.query<ResultSetHeader>(
        `INSERT INTO meetings (title, description, creator_id, start_time, end_time, location)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          data.title,
          data.description || null,
          creatorId,
          data.start_time,
          data.end_time || null,
          data.location || null
        ]
      );

      const meetingId = result.insertId;

      // 添加创建者为主持人
      await connection.query(
        `INSERT INTO meeting_participants (meeting_id, user_id, role, status)
         VALUES (?, ?, ?, ?)`,
        [meetingId, creatorId, ParticipantRole.HOST, 'accepted']
      );

      // 添加其他参会人员
      if (data.participants && data.participants.length > 0) {
        const values = data.participants.map((userId) => [
          meetingId,
          userId,
          ParticipantRole.PARTICIPANT,
          'invited'
        ]);

        await connection.query(
          `INSERT INTO meeting_participants (meeting_id, user_id, role, status) VALUES ?`,
          [values]
        );
      }

      await connection.commit();

      const meeting = await this.findById(meetingId);
      if (!meeting) {
        throw new Error('Failed to create meeting');
      }

      return meeting;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * 根据ID查找会议
   */
  static async findById(id: number): Promise<Meeting | null> {
    const [rows] = await mysqlPool.query<RowDataPacket[]>(
      'SELECT * FROM meetings WHERE id = ?',
      [id]
    );

    return rows.length > 0 ? (rows[0] as Meeting) : null;
  }

  /**
   * 获取会议列表
   */
  static async list(params: {
    userId: number;
    page: number;
    pageSize: number;
    status?: MeetingStatus;
    startDate?: string;
    endDate?: string;
  }) {
    const { userId, page, pageSize, status, startDate, endDate } = params;
    const offset = (page - 1) * pageSize;

    // 构建查询条件
    const conditions: string[] = ['mp.user_id = ?'];
    const values: any[] = [userId];

    if (status) {
      conditions.push('m.status = ?');
      values.push(status);
    }

    if (startDate) {
      conditions.push('m.start_time >= ?');
      values.push(startDate);
    }

    if (endDate) {
      conditions.push('m.start_time <= ?');
      values.push(endDate);
    }

    const whereClause = conditions.join(' AND ');

    // 查询总数
    const [countRows] = await mysqlPool.query<RowDataPacket[]>(
      `SELECT COUNT(DISTINCT m.id) as total
       FROM meetings m
       INNER JOIN meeting_participants mp ON m.id = mp.meeting_id
       WHERE ${whereClause}`,
      values
    );

    const total = countRows[0].total;

    // 查询列表
    const [rows] = await mysqlPool.query<RowDataPacket[]>(
      `SELECT DISTINCT m.*
       FROM meetings m
       INNER JOIN meeting_participants mp ON m.id = mp.meeting_id
       WHERE ${whereClause}
       ORDER BY m.start_time DESC
       LIMIT ? OFFSET ?`,
      [...values, pageSize, offset]
    );

    return {
      list: rows as Meeting[],
      total,
      page,
      pageSize
    };
  }

  /**
   * 更新会议
   */
  static async update(id: number, data: Partial<Meeting>): Promise<Meeting> {
    const updates: string[] = [];
    const values: any[] = [];

    const allowedFields = [
      'title',
      'description',
      'start_time',
      'end_time',
      'location',
      'status',
      'recording_url',
      'recording_duration',
      'transcription_status',
      'summary_status'
    ];

    for (const field of allowedFields) {
      if (data[field as keyof Meeting] !== undefined) {
        updates.push(`${field} = ?`);
        values.push(data[field as keyof Meeting]);
      }
    }

    if (updates.length === 0) {
      const meeting = await this.findById(id);
      if (!meeting) {
        throw new Error('Meeting not found');
      }
      return meeting;
    }

    values.push(id);
    await mysqlPool.query(
      `UPDATE meetings SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    const meeting = await this.findById(id);
    if (!meeting) {
      throw new Error('Meeting not found');
    }

    return meeting;
  }

  /**
   * 删除会议
   */
  static async delete(id: number): Promise<void> {
    await mysqlPool.query('DELETE FROM meetings WHERE id = ?', [id]);
  }

  /**
   * 开始会议
   */
  static async start(id: number): Promise<Meeting> {
    await mysqlPool.query(
      `UPDATE meetings 
       SET status = ?, actual_start_time = NOW()
       WHERE id = ?`,
      [MeetingStatus.ONGOING, id]
    );

    const meeting = await this.findById(id);
    if (!meeting) {
      throw new Error('Meeting not found');
    }

    return meeting;
  }

  /**
   * 结束会议
   */
  static async end(id: number): Promise<Meeting> {
    await mysqlPool.query(
      `UPDATE meetings 
       SET status = ?, actual_end_time = NOW()
       WHERE id = ?`,
      [MeetingStatus.COMPLETED, id]
    );

    const meeting = await this.findById(id);
    if (!meeting) {
      throw new Error('Meeting not found');
    }

    return meeting;
  }

  /**
   * 检查用户是否有权限访问会议
   */
  static async checkAccess(meetingId: number, userId: number): Promise<boolean> {
    const [rows] = await mysqlPool.query<RowDataPacket[]>(
      `SELECT 1 FROM meeting_participants 
       WHERE meeting_id = ? AND user_id = ?`,
      [meetingId, userId]
    );

    return rows.length > 0;
  }

  /**
   * 获取会议参与者列表
   */
  static async getParticipants(meetingId: number) {
    const [rows] = await mysqlPool.query<RowDataPacket[]>(
      `SELECT mp.*, u.nickname, u.avatar_url
       FROM meeting_participants mp
       LEFT JOIN users u ON mp.user_id = u.id
       WHERE mp.meeting_id = ?
       ORDER BY mp.role, mp.created_at`,
      [meetingId]
    );

    return rows;
  }

  /**
   * 添加参会人员
   */
  static async addParticipant(
    meetingId: number,
    userId: number,
    role: ParticipantRole = ParticipantRole.PARTICIPANT
  ) {
    await mysqlPool.query(
      `INSERT INTO meeting_participants (meeting_id, user_id, role, status)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE role = ?, status = ?`,
      [meetingId, userId, role, 'invited', role, 'invited']
    );
  }

  /**
   * 移除参会人员
   */
  static async removeParticipant(meetingId: number, userId: number) {
    await mysqlPool.query(
      'DELETE FROM meeting_participants WHERE meeting_id = ? AND user_id = ?',
      [meetingId, userId]
    );
  }
}

export default MeetingService;
