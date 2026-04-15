Page({
  data: {
    hasUserInfo: false,
    hasPhone: false,
    userInfo: {},
    inviteCode: ''
  },

  onLoad(options) {
    // 获取推荐码
    if (options.inviteCode) {
      this.setData({
        inviteCode: options.inviteCode
      });
      wx.setStorageSync('inviteCode', options.inviteCode);
    }
    
    // 检查是否已登录
    const token = wx.getStorageSync('token');
    if (token) {
      this.getUserInfo();
    }
  },

  wechatLogin() {
    const that = this;
    
    // 微信登录
    wx.login({
      success(res) {
        if (res.code) {
          const app = getApp();
          wx.request({
            url: app.globalData.baseUrl + '/auth/wechat',
            method: 'POST',
            data: {
              code: res.code,
              inviteCode: that.data.inviteCode
            },
            success(res) {
              if (res.data.code === 200) {
                const { token, userInfo } = res.data.data;
                
                // 保存 token
                wx.setStorageSync('token', token);
                app.globalData.token = token;
                app.globalData.userInfo = userInfo;
                
                that.setData({
                  hasUserInfo: true,
                  userInfo
                });
                
                // 检查是否绑定手机
                if (!userInfo.phone) {
                  that.setData({
                    hasPhone: false
                  });
                } else {
                  that.setData({
                    hasPhone: true
                  });
                  // 登录成功，跳转回上一页
                  setTimeout(() => {
                    that.goBack();
                  }, 1000);
                }
              }
            }
          });
        }
      }
    });
  },

  getPhoneNumber(e) {
    if (e.detail.errMsg === 'getPhoneNumber:ok') {
      const that = this;
      const app = getApp();
      
      wx.request({
        url: app.globalData.baseUrl + '/user/bindPhone',
        method: 'POST',
        header: {
          'Authorization': 'Bearer ' + app.globalData.token
        },
        data: {
          encryptedData: e.detail.encryptedData,
          iv: e.detail.iv
        },
        success(res) {
          if (res.data.code === 200) {
            wx.showToast({
              title: '绑定成功',
              icon: 'success'
            });
            
            that.setData({
              hasPhone: true
            });
            
            // 跳转回上一页
            setTimeout(() => {
              that.goBack();
            }, 1000);
          }
        }
      });
    }
  },

  getUserInfo() {
    const app = getApp();
    if (app.globalData.userInfo) {
      this.setData({
        hasUserInfo: true,
        userInfo: app.globalData.userInfo
      });
      
      // 检查是否绑定手机
      if (app.globalData.userInfo.phone) {
        this.setData({
          hasPhone: true
        });
      }
    }
  },

  goBack() {
    const pages = getCurrentPages();
    const redirect = wx.getStorageSync('redirect');
    
    if (redirect && pages.length > 1) {
      wx.redirectTo({
        url: redirect
      });
    } else if (pages.length > 1) {
      wx.navigateBack();
    } else {
      wx.switchTab({
        url: '/pages/user/user'
      });
    }
  }
});
