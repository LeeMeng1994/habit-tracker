App({
  onLaunch() {
    // 检查本地存储
    const habits = wx.getStorageSync('habit_tracker_data');
    if (!habits) {
      wx.setStorageSync('habit_tracker_data', '[]');
    }
    console.log('习惯打卡小程序启动');
  },

  onShow() {
    console.log('小程序显示');
  },

  onHide() {
    console.log('小程序隐藏');
  }
});
