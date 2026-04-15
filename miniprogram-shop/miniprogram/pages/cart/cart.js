Page({
  data: {
    cartList: [],
    allSelected: false,
    totalPrice: 0,
    selectedCount: 0
  },

  onShow() {
    this.loadCart();
  },

  loadCart() {
    let cart = wx.getStorageSync('cart') || [];
    
    // 默认选中所有商品
    cart = cart.map(item => ({
      ...item,
      selected: item.selected !== undefined ? item.selected : true
    }));
    
    this.setData({
      cartList: cart
    });
    
    this.calculateTotal();
  },

  calculateTotal() {
    const selectedItems = this.data.cartList.filter(item => item.selected);
    const totalPrice = selectedItems.reduce((sum, item) => sum + item.price * item.count, 0).toFixed(2);
    const selectedCount = selectedItems.reduce((sum, item) => sum + item.count, 0);
    const allSelected = this.data.cartList.length > 0 && this.data.cartList.every(item => item.selected);
    
    this.setData({
      totalPrice,
      selectedCount,
      allSelected
    });
  },

  toggleSelect(e) {
    const id = e.currentTarget.dataset.id;
    const cartList = this.data.cartList.map(item => {
      if (item.id === id) {
        return {
          ...item,
          selected: !item.selected
        };
      }
      return item;
    });
    
    this.setData({
      cartList
    });
    
    this.calculateTotal();
  },

  toggleSelectAll() {
    const allSelected = !this.data.allSelected;
    const cartList = this.data.cartList.map(item => ({
      ...item,
      selected: allSelected
    }));
    
    this.setData({
      cartList,
      allSelected
    });
    
    this.calculateTotal();
  },

  increaseCount(e) {
    const id = e.currentTarget.dataset.id;
    const cartList = this.data.cartList.map(item => {
      if (item.id === id) {
        return {
          ...item,
          count: item.count + 1
        };
      }
      return item;
    });
    
    this.setData({
      cartList
    });
    
    this.calculateTotal();
    this.saveCart(cartList);
  },

  decreaseCount(e) {
    const id = e.currentTarget.dataset.id;
    let cartList = this.data.cartList.map(item => {
      if (item.id === id) {
        return {
          ...item,
          count: Math.max(1, item.count - 1)
        };
      }
      return item;
    });
    
    this.setData({
      cartList
    });
    
    this.calculateTotal();
    this.saveCart(cartList);
  },

  deleteItem(e) {
    const id = e.currentTarget.dataset.id;
    const that = this;
    
    wx.showModal({
      title: '提示',
      content: '确定要删除该商品吗？',
      success(res) {
        if (res.confirm) {
          const cartList = that.data.cartList.filter(item => item.id !== id);
          that.setData({
            cartList
          });
          
          that.calculateTotal();
          that.saveCart(cartList);
          
          // 更新角标
          const app = getApp();
          app.globalData.cartCount = cartList.length;
          app.setTabBarBadge(app.globalData.cartCount);
        }
      }
    });
  },

  saveCart(cartList) {
    wx.setStorageSync('cart', cartList);
  },

  checkout() {
    if (this.data.selectedCount === 0) {
      wx.showToast({
        title: '请选择商品',
        icon: 'none'
      });
      return;
    }
    
    // 检查登录状态
    const token = wx.getStorageSync('token');
    if (!token) {
      wx.navigateTo({
        url: '/pages/login/login?redirect=/pages/order/order'
      });
      return;
    }
    
    // 跳转到订单确认页
    wx.navigateTo({
      url: '/pages/order/order?type=cart'
    });
  },

  goDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/pages/detail/detail?id=' + id
    });
  },

  goShopping() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  }
});
