// 任务相关API
const { get, post, put, del } = require('../utils/request');

/**
 * 获取任务列表
 */
function getTaskList(params) {
  return get('/tasks', params);
}

/**
 * 获取任务详情
 */
function getTaskDetail(id) {
  return get(`/tasks/${id}`);
}

/**
 * 创建任务
 */
function createTask(data) {
  return post('/tasks', data);
}

/**
 * 更新任务
 */
function updateTask(id, data) {
  return put(`/tasks/${id}`, data);
}

/**
 * 删除任务
 */
function deleteTask(id) {
  return del(`/tasks/${id}`);
}

/**
 * 完成任务
 */
function completeTask(id) {
  return post(`/tasks/${id}/complete`);
}

module.exports = {
  getTaskList,
  getTaskDetail,
  createTask,
  updateTask,
  deleteTask,
  completeTask
};
