App({
  globalData: {
    userInfo: null,
    token: '',
    baseUrl: 'http://localhost:3000/api',
    cartCount: 0
  },
  
  onLaunch() {
    // 检查登录状态
    const token = wx.getStorageSync('token');
    if (token) {
      this.globalData.token = token;
      this.getUserInfo();
    }
    
    // 获取购物车数量
    this.updateCartCount();
  },
  
  getUserInfo() {
    const that = this;
    wx.request({
      url: this.globalData.baseUrl + '/user/info',
      header: {
        'Authorization': 'Bearer ' + this.globalData.token
      },
      success(res) {
        if (res.data.code === 200) {
          that.globalData.userInfo = res.data.data;
        }
      }
    });
  },
  
  updateCartCount() {
    const cart = wx.getStorageSync('cart') || [];
    this.globalData.cartCount = cart.length;
  },
  
  setTabBarBadge(count) {
    if (count > 0) {
      wx.setTabBarBadge({
        index: 1,
        text: count.toString()
      });
    } else {
      wx.removeTabBarBadge({
        index: 1
      });
    }
  }
});
