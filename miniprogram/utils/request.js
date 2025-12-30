// 封装的网络请求工具
const app = getApp();

/**
 * HTTP请求封装
 */
function request(options) {
  return new Promise((resolve, reject) => {
    const {
      url,
      method = 'GET',
      data = {},
      header = {},
      showLoading = true
    } = options;

    if (showLoading) {
      wx.showLoading({
        title: '加载中...',
        mask: true
      });
    }

    const token = app.globalData.token;
    const requestHeader = {
      'Content-Type': 'application/json',
      ...header
    };

    if (token) {
      requestHeader['Authorization'] = `Bearer ${token}`;
    }

    wx.request({
      url: `${app.globalData.baseUrl}${url}`,
      method,
      data,
      header: requestHeader,
      success: (res) => {
        if (showLoading) {
          wx.hideLoading();
        }

        if (res.statusCode === 200) {
          if (res.data.code === 0) {
            resolve(res.data);
          } else if (res.data.code === 401) {
            // 未授权，跳转登录
            app.logout();
            wx.showToast({
              title: '请先登录',
              icon: 'none'
            });
            setTimeout(() => {
              wx.reLaunch({
                url: '/pages/index/index'
              });
            }, 1500);
            reject(new Error(res.data.message));
          } else {
            wx.showToast({
              title: res.data.message || '请求失败',
              icon: 'none'
            });
            reject(new Error(res.data.message));
          }
        } else {
          wx.showToast({
            title: '网络错误',
            icon: 'none'
          });
          reject(new Error('网络错误'));
        }
      },
      fail: (error) => {
        if (showLoading) {
          wx.hideLoading();
        }
        wx.showToast({
          title: '网络连接失败',
          icon: 'none'
        });
        reject(error);
      }
    });
  });
}

/**
 * GET请求
 */
function get(url, data = {}, options = {}) {
  return request({
    url,
    method: 'GET',
    data,
    ...options
  });
}

/**
 * POST请求
 */
function post(url, data = {}, options = {}) {
  return request({
    url,
    method: 'POST',
    data,
    ...options
  });
}

/**
 * PUT请求
 */
function put(url, data = {}, options = {}) {
  return request({
    url,
    method: 'PUT',
    data,
    ...options
  });
}

/**
 * DELETE请求
 */
function del(url, data = {}, options = {}) {
  return request({
    url,
    method: 'DELETE',
    data,
    ...options
  });
}

module.exports = {
  request,
  get,
  post,
  put,
  del
};
