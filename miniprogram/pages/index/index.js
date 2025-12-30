// pages/index/index.js
const app = getApp();
const meetingApi = require('../../api/meeting');
const taskApi = require('../../api/task');

Page({
  data: {
    isLoggedIn: false,
    userInfo: null,
    stats: {
      totalMeetings: 0,
      pendingTasks: 0,
      completedTasks: 0
    },
    recentMeetings: []
  },

  onLoad() {
    this.checkLoginStatus();
  },

  onShow() {
    this.checkLoginStatus();
    if (this.data.isLoggedIn) {
      this.loadData();
    }
  },

  /**
   * 检查登录状态
   */
  checkLoginStatus() {
    const isLoggedIn = app.isLoggedIn();
    const userInfo = app.globalData.userInfo;
    
    this.setData({
      isLoggedIn,
      userInfo
    });
  },

  /**
   * 加载数据
   */
  async loadData() {
    try {
      // 加载最近会议
      const meetingRes = await meetingApi.getMeetingList({
        page: 1,
        pageSize: 5
      });
      
      const meetings = meetingRes.data.list.map(item => ({
        ...item,
        statusText: this.getStatusText(item.status),
        start_time: this.formatTime(item.start_time)
      }));

      // 加载任务统计
      const pendingRes = await taskApi.getTaskList({
        status: 'pending',
        page: 1,
        pageSize: 1
      });

      const completedRes = await taskApi.getTaskList({
        status: 'completed',
        page: 1,
        pageSize: 1
      });

      this.setData({
        recentMeetings: meetings,
        'stats.totalMeetings': meetingRes.data.total,
        'stats.pendingTasks': pendingRes.data.total,
        'stats.completedTasks': completedRes.data.total
      });
    } catch (error) {
      console.error('加载数据失败:', error);
    }
  },

  /**
   * 登录
   */
  async handleLogin() {
    try {
      wx.showLoading({ title: '登录中...' });
      await app.login();
      wx.hideLoading();
      
      this.setData({
        isLoggedIn: true,
        userInfo: app.globalData.userInfo
      });
      
      this.loadData();
      
      wx.showToast({
        title: '登录成功',
        icon: 'success'
      });
    } catch (error) {
      wx.hideLoading();
      wx.showToast({
        title: '登录失败',
        icon: 'none'
      });
    }
  },

  /**
   * 跳转到创建会议
   */
  goToCreateMeeting() {
    wx.navigateTo({
      url: '/pages/meeting/create'
    });
  },

  /**
   * 跳转到会议列表
   */
  goToMeetingList() {
    wx.switchTab({
      url: '/pages/meeting/list'
    });
  },

  /**
   * 跳转到任务列表
   */
  goToTaskList() {
    wx.switchTab({
      url: '/pages/task/list'
    });
  },

  /**
   * 跳转到会议详情
   */
  goToMeetingDetail(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/meeting/detail?id=${id}`
    });
  },

  /**
   * 获取状态文本
   */
  getStatusText(status) {
    const statusMap = {
      scheduled: '待开始',
      ongoing: '进行中',
      completed: '已结束',
      cancelled: '已取消'
    };
    return statusMap[status] || status;
  },

  /**
   * 格式化时间
   */
  formatTime(timeStr) {
    const date = new Date(timeStr);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
    
    return `${year}-${month}-${day} ${hour}:${minute}`;
  }
});
