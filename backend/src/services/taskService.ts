import { mysqlPool } from '../config/database';
import { Task, CreateTaskDto, TaskStatus } from '../types';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export class TaskService {
  /**
   * 创建任务
   */
  static async create(data: CreateTaskDto): Promise<Task> {
    const [result] = await mysqlPool.query<ResultSetHeader>(
      `INSERT INTO tasks 
       (meeting_id, title, description, assignee_id, priority, due_date, source_type)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.meeting_id,
        data.title,
        data.description || null,
        data.assignee_id || null,
        data.priority || 'medium',
        data.due_date || null,
        data.source_type || 'manual'
      ]
    );

    const task = await this.findById(result.insertId);
    if (!task) {
      throw new Error('Failed to create task');
    }

    return task;
  }

  /**
   * 根据ID查找任务
   */
  static async findById(id: number): Promise<Task | null> {
    const [rows] = await mysqlPool.query<RowDataPacket[]>(
      'SELECT * FROM tasks WHERE id = ?',
      [id]
    );

    return rows.length > 0 ? (rows[0] as Task) : null;
  }

  /**
   * 获取任务列表
   */
  static async list(params: {
    page: number;
    pageSize: number;
    meeting_id?: number;
    assignee_id?: number;
    status?: TaskStatus;
    priority?: string;
  }) {
    const { page, pageSize, meeting_id, assignee_id, status, priority } = params;
    const offset = (page - 1) * pageSize;

    const conditions: string[] = ['1=1'];
    const values: any[] = [];

    if (meeting_id) {
      conditions.push('meeting_id = ?');
      values.push(meeting_id);
    }

    if (assignee_id) {
      conditions.push('assignee_id = ?');
      values.push(assignee_id);
    }

    if (status) {
      conditions.push('status = ?');
      values.push(status);
    }

    if (priority) {
      conditions.push('priority = ?');
      values.push(priority);
    }

    const whereClause = conditions.join(' AND ');

    // 查询总数
    const [countRows] = await mysqlPool.query<RowDataPacket[]>(
      `SELECT COUNT(*) as total FROM tasks WHERE ${whereClause}`,
      values
    );

    const total = countRows[0].total;

    // 查询列表
    const [rows] = await mysqlPool.query<RowDataPacket[]>(
      `SELECT * FROM tasks 
       WHERE ${whereClause}
       ORDER BY 
         FIELD(priority, 'urgent', 'high', 'medium', 'low'),
         due_date ASC,
         created_at DESC
       LIMIT ? OFFSET ?`,
      [...values, pageSize, offset]
    );

    return {
      list: rows as Task[],
      total,
      page,
      pageSize
    };
  }

  /**
   * 更新任务
   */
  static async update(id: number, data: Partial<Task>): Promise<Task> {
    const updates: string[] = [];
    const values: any[] = [];

    const allowedFields = [
      'title',
      'description',
      'assignee_id',
      'priority',
      'status',
      'due_date',
      'progress'
    ];

    for (const field of allowedFields) {
      if (data[field as keyof Task] !== undefined) {
        updates.push(`${field} = ?`);
        values.push(data[field as keyof Task]);
      }
    }

    // 如果状态改为已完成，自动设置完成时间
    if (data.status === TaskStatus.COMPLETED) {
      updates.push('completed_at = NOW()');
    }

    if (updates.length === 0) {
      const task = await this.findById(id);
      if (!task) {
        throw new Error('Task not found');
      }
      return task;
    }

    values.push(id);
    await mysqlPool.query(`UPDATE tasks SET ${updates.join(', ')} WHERE id = ?`, values);

    const task = await this.findById(id);
    if (!task) {
      throw new Error('Task not found');
    }

    return task;
  }

  /**
   * 删除任务
   */
  static async delete(id: number): Promise<void> {
    await mysqlPool.query('DELETE FROM tasks WHERE id = ?', [id]);
  }

  /**
   * 完成任务
   */
  static async complete(id: number): Promise<Task> {
    await mysqlPool.query(
      `UPDATE tasks SET status = ?, progress = 100, completed_at = NOW() WHERE id = ?`,
      [TaskStatus.COMPLETED, id]
    );

    const task = await this.findById(id);
    if (!task) {
      throw new Error('Task not found');
    }

    return task;
  }

  /**
   * 批量创建任务
   */
  static async batchCreate(tasks: CreateTaskDto[]): Promise<void> {
    if (tasks.length === 0) {
      return;
    }

    const values = tasks.map((task) => [
      task.meeting_id,
      task.title,
      task.description || null,
      task.assignee_id || null,
      task.priority || 'medium',
      task.due_date || null,
      task.source_type || 'auto'
    ]);

    await mysqlPool.query(
      `INSERT INTO tasks 
       (meeting_id, title, description, assignee_id, priority, due_date, source_type)
       VALUES ?`,
      [values]
    );
  }
}

export default TaskService;
