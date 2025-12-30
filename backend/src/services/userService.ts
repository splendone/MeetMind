import { mysqlPool } from '../config/database';
import { User } from '../types';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export class UserService {
  /**
   * 根据openid查找用户
   */
  static async findByOpenid(openid: string): Promise<User | null> {
    const [rows] = await mysqlPool.query<RowDataPacket[]>(
      'SELECT * FROM users WHERE openid = ?',
      [openid]
    );

    return rows.length > 0 ? (rows[0] as User) : null;
  }

  /**
   * 根据ID查找用户
   */
  static async findById(id: number): Promise<User | null> {
    const [rows] = await mysqlPool.query<RowDataPacket[]>(
      'SELECT * FROM users WHERE id = ?',
      [id]
    );

    return rows.length > 0 ? (rows[0] as User) : null;
  }

  /**
   * 创建用户
   */
  static async create(data: {
    openid: string;
    unionid?: string;
    nickname?: string;
    avatar_url?: string;
  }): Promise<User> {
    const [result] = await mysqlPool.query<ResultSetHeader>(
      'INSERT INTO users (openid, unionid, nickname, avatar_url) VALUES (?, ?, ?, ?)',
      [data.openid, data.unionid, data.nickname, data.avatar_url]
    );

    const user = await this.findById(result.insertId);
    if (!user) {
      throw new Error('Failed to create user');
    }

    return user;
  }

  /**
   * 更新用户信息
   */
  static async update(
    id: number,
    data: {
      nickname?: string;
      avatar_url?: string;
      phone?: string;
      email?: string;
    }
  ): Promise<User> {
    const updates: string[] = [];
    const values: any[] = [];

    if (data.nickname !== undefined) {
      updates.push('nickname = ?');
      values.push(data.nickname);
    }
    if (data.avatar_url !== undefined) {
      updates.push('avatar_url = ?');
      values.push(data.avatar_url);
    }
    if (data.phone !== undefined) {
      updates.push('phone = ?');
      values.push(data.phone);
    }
    if (data.email !== undefined) {
      updates.push('email = ?');
      values.push(data.email);
    }

    if (updates.length === 0) {
      const user = await this.findById(id);
      if (!user) {
        throw new Error('User not found');
      }
      return user;
    }

    values.push(id);
    await mysqlPool.query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    const user = await this.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    return user;
  }

  /**
   * 根据ID列表批量查询用户
   */
  static async findByIds(ids: number[]): Promise<User[]> {
    if (ids.length === 0) {
      return [];
    }

    const [rows] = await mysqlPool.query<RowDataPacket[]>(
      'SELECT * FROM users WHERE id IN (?)',
      [ids]
    );

    return rows as User[];
  }
}

export default UserService;
