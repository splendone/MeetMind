import mysql from 'mysql2/promise';
import { createClient } from 'redis';
import { MongoClient } from 'mongodb';
import config from './index';
import logger from '../utils/logger';

// MySQL连接池
export const mysqlPool = mysql.createPool({
  host: config.mysql.host,
  port: config.mysql.port,
  user: config.mysql.user,
  password: config.mysql.password,
  database: config.mysql.database,
  connectionLimit: config.mysql.connectionLimit,
  waitForConnections: config.mysql.waitForConnections,
  queueLimit: config.mysql.queueLimit
});

// 测试MySQL连接
export async function testMySQLConnection() {
  try {
    const connection = await mysqlPool.getConnection();
    logger.info('MySQL connected successfully');
    connection.release();
    return true;
  } catch (error) {
    logger.error('MySQL connection failed:', error);
    return false;
  }
}

// Redis客户端
export const redisClient = createClient({
  socket: {
    host: config.redis.host,
    port: config.redis.port
  },
  password: config.redis.password,
  database: config.redis.db
});

redisClient.on('error', (err) => {
  logger.error('Redis Client Error:', err);
});

redisClient.on('connect', () => {
  logger.info('Redis connected successfully');
});

// 连接Redis
export async function connectRedis() {
  try {
    await redisClient.connect();
    return true;
  } catch (error) {
    logger.error('Redis connection failed:', error);
    return false;
  }
}

// MongoDB客户端
let mongoClient: MongoClient | null = null;

export async function connectMongoDB() {
  try {
    mongoClient = new MongoClient(config.mongodb.uri);
    await mongoClient.connect();
    logger.info('MongoDB connected successfully');
    return mongoClient.db();
  } catch (error) {
    logger.error('MongoDB connection failed:', error);
    throw error;
  }
}

export function getMongoClient() {
  if (!mongoClient) {
    throw new Error('MongoDB client not initialized');
  }
  return mongoClient;
}

export function getMongoDb() {
  return getMongoClient().db();
}

// 初始化所有数据库连接
export async function initDatabases() {
  const mysqlOk = await testMySQLConnection();
  const redisOk = await connectRedis();
  
  try {
    await connectMongoDB();
    logger.info('All databases initialized successfully');
  } catch (error) {
    logger.error('Database initialization failed');
    throw error;
  }
}

// 关闭所有数据库连接
export async function closeDatabases() {
  try {
    await mysqlPool.end();
    await redisClient.quit();
    if (mongoClient) {
      await mongoClient.close();
    }
    logger.info('All database connections closed');
  } catch (error) {
    logger.error('Error closing database connections:', error);
  }
}
