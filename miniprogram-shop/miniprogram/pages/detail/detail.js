Page({
  data: {
    productId: '',
    product: {}
  },

  onLoad(options) {
    if (options.id) {
      this.setData({
        productId: options.id
      });
      this.loadProductDetail();
    }
  },

  loadProductDetail() {
    const app = getApp();
    wx.request({
      url: app.globalData.baseUrl + '/product/detail/' + this.data.productId,
      success: (res) => {
        if (res.data.code === 200) {
          this.setData({
            product: res.data.data
          });
        }
      }
    });
  },

  addToCart() {
    const cart = wx.getStorageSync('cart') || [];
    const product = this.data.product;
    
    // 检查是否已存在
    const index = cart.findIndex(item => item.id === product.id);
    if (index > -1) {
      cart[index].count += 1;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.images[0],
        count: 1,
        stock: product.stock
      });
    }
    
    wx.setStorageSync('cart', cart);
    
    // 更新全局购物车数量
    const app = getApp();
    app.globalData.cartCount = cart.length;
    app.setTabBarBadge(app.globalData.cartCount);
    
    wx.showToast({
      title: '已加入购物车',
      icon: 'success'
    });
  },

  buyNow() {
    // 检查登录状态
    const token = wx.getStorageSync('token');
    if (!token) {
      wx.navigateTo({
        url: '/pages/login/login?redirect=/pages/order/order?type=buy&productId=' + this.data.productId
      });
      return;
    }
    
    // 直接创建订单
    wx.navigateTo({
      url: '/pages/order/order?type=buy&productId=' + this.data.productId
    });
  }
});
