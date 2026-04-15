Page({
  data: {
    banners: [],
    categories: [],
    products: []
  },

  onLoad() {
    this.loadData();
  },

  onShow() {
    // 更新购物车角标
    const app = getApp();
    app.setTabBarBadge(app.globalData.cartCount);
  },

  loadData() {
    const app = getApp();
    wx.request({
      url: app.globalData.baseUrl + '/home/data',
      success: (res) => {
        if (res.data.code === 200) {
          this.setData({
            banners: res.data.data.banners,
            categories: res.data.data.categories,
            products: res.data.data.products
          });
        }
      }
    });
  },

  onSearch(e) {
    const keyword = e.detail.value;
    if (keyword) {
      wx.navigateTo({
        url: '/pages/index/index?keyword=' + keyword
      });
    }
  },

  onBannerTap(e) {
    const id = e.currentTarget.dataset.id;
    // 跳转到活动页面或商品详情
  },

  onCategoryTap(e) {
    const categoryId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/pages/index/index?categoryId=' + categoryId
    });
  },

  onProductTap(e) {
    const productId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/pages/detail/detail?id=' + productId
    });
  }
});
