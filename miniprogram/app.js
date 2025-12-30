// app.js
App({
  onLaunch() {
    // 检查登录状态
    this.checkLoginStatus();
  },

  globalData: {
    userInfo: null,
    token: null,
    baseUrl: 'http://localhost:3000/api/v1' // 开发环境API地址，生产环境需要修改
  },

  /**
   * 检查登录状态
   */
  checkLoginStatus() {
    const token = wx.getStorageSync('token');
    if (token) {
      this.globalData.token = token;
      // 验证token有效性
      this.getUserInfo();
    }
  },

  /**
   * 获取用户信息
   */
  getUserInfo() {
    wx.request({
      url: `${this.globalData.baseUrl}/users/profile`,
      header: {
        'Authorization': `Bearer ${this.globalData.token}`
      },
      success: (res) => {
        if (res.data.code === 0) {
          this.globalData.userInfo = res.data.data;
        } else {
          // Token失效，清除登录状态
          this.logout();
        }
      },
      fail: () => {
        this.logout();
      }
    });
  },

  /**
   * 登录
   */
  login() {
    return new Promise((resolve, reject) => {
      wx.login({
        success: (res) => {
          if (res.code) {
            // 调用后端登录接口
            wx.request({
              url: `${this.globalData.baseUrl}/auth/login`,
              method: 'POST',
              data: {
                code: res.code
              },
              success: (response) => {
                if (response.data.code === 0) {
                  const { user, accessToken } = response.data.data;
                  
                  // 保存token和用户信息
                  wx.setStorageSync('token', accessToken);
                  this.globalData.token = accessToken;
                  this.globalData.userInfo = user;
                  
                  resolve(user);
                } else {
                  reject(new Error(response.data.message));
                }
              },
              fail: reject
            });
          } else {
            reject(new Error('获取code失败'));
          }
        },
        fail: reject
      });
    });
  },

  /**
   * 登出
   */
  logout() {
    wx.removeStorageSync('token');
    this.globalData.token = null;
    this.globalData.userInfo = null;
  },

  /**
   * 检查是否已登录
   */
  isLoggedIn() {
    return !!this.globalData.token;
  }
});
