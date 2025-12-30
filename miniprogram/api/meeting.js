// 会议相关API
const { get, post, put, del } = require('../utils/request');

/**
 * 获取会议列表
 */
function getMeetingList(params) {
  return get('/meetings', params);
}

/**
 * 获取会议详情
 */
function getMeetingDetail(id) {
  return get(`/meetings/${id}`);
}

/**
 * 创建会议
 */
function createMeeting(data) {
  return post('/meetings', data);
}

/**
 * 更新会议
 */
function updateMeeting(id, data) {
  return put(`/meetings/${id}`, data);
}

/**
 * 删除会议
 */
function deleteMeeting(id) {
  return del(`/meetings/${id}`);
}

/**
 * 开始会议
 */
function startMeeting(id) {
  return post(`/meetings/${id}/start`);
}

/**
 * 结束会议
 */
function endMeeting(id) {
  return post(`/meetings/${id}/end`);
}

/**
 * 转写会议录音
 */
function transcribeMeeting(id) {
  return post(`/meetings/${id}/transcribe`);
}

/**
 * 生成会议摘要
 */
function generateSummary(id) {
  return post(`/meetings/${id}/summary`);
}

module.exports = {
  getMeetingList,
  getMeetingDetail,
  createMeeting,
  updateMeeting,
  deleteMeeting,
  startMeeting,
  endMeeting,
  transcribeMeeting,
  generateSummary
};
