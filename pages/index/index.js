const storage = require('../../utils/storage.js');
const reminder = require('../../utils/reminder.js');
const achievement = require('../../utils/achievement.js');

Page({
  data: {
    habits: [],
    today: '',
    weekDays: ['日', '一', '二', '三', '四', '五', '六'],
    currentWeek: [],
    newAchievements: [],
    showAchievementModal: false
  },

  onLoad() {
    this.setData({ today: storage.getToday() });
    this.generateWeekDays();
    // 清理过期提醒记录
    reminder.cleanExpiredReminders();
    // 检查提醒
    this.checkRemindersWithDelay();
  },

  onShow() {
    this.loadHabits();
    // 页面显示时再次检查提醒（从后台切换回来）
    this.checkRemindersWithDelay();
  },

  // 延迟检查提醒，避免页面切换时立即弹窗影响体验
  checkRemindersWithDelay() {
    setTimeout(() => {
      reminder.checkReminders();
    }, 500);
  },

  // 生成本周日期
  generateWeekDays() {
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    
    const weekDays = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + i);
      weekDays.push({
        day: this.data.weekDays[i],
        date: date.getDate(),
        fullDate: storage.formatDate(date),
        isToday: i === today.getDay()
      });
    }
    
    this.setData({ currentWeek: weekDays });
  },

  // 加载习惯列表
  loadHabits() {
    const habits = storage.getHabits();
    const today = storage.getToday();
    
    const habitsWithStatus = habits.map(habit => ({
      ...habit,
      checked: storage.isCheckedIn(habit.id, today),
      streak: storage.getStreak(habit.id),
      weekStats: storage.getWeekStats(habit.id)
    }));
    
    this.setData({ habits: habitsWithStatus });
  },

  // 打卡/取消打卡
  toggleCheckIn(e) {
    const { id } = e.currentTarget.dataset;
    const habit = this.data.habits.find(h => h.id === id);
    
    if (habit.checked) {
      storage.uncheckIn(id);
      wx.showToast({ title: '已取消打卡', icon: 'none' });
    } else {
      storage.checkIn(id);
      
      // 播放音效
      this.playCheckInSound();
      
      // 检查成就
      const stats = this.calculateStats(id);
      const newAchievements = achievement.checkAchievements(stats);
      
      if (newAchievements.length > 0) {
        this.setData({ newAchievements });
        this.showAchievementModal();
      }
      
      wx.showToast({ title: '打卡成功！', icon: 'success' });
    }
    
    this.loadHabits();
  },

  // 播放打卡音效
  playCheckInSound() {
    const innerAudioContext = wx.createInnerAudioContext();
    innerAudioContext.src = '/assets/sounds/checkin.mp3';
    innerAudioContext.play();
  },

  // 计算统计数据（用于成就检查）
  calculateStats(habitId) {
    const habits = storage.getHabits();
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return {};

    const now = new Date();
    const hour = now.getHours();
    
    // 计算早起/夜猫子打卡
    let earlyCheckIns = 0;
    let lateCheckIns = 0;
    
    // 简化处理：根据当前时间判断本次打卡
    if (hour < 8) earlyCheckIns = 1;
    if (hour >= 22) lateCheckIns = 1;

    // 计算本周完成率
    const weekStats = storage.getWeekStats(habitId);
    
    return {
      totalCheckIns: habit.checkIns.length,
      currentStreak: storage.getStreak(habitId),
      weeklyCompletion: Math.round((weekStats.completed / weekStats.total) * 100),
      earlyCheckIns: earlyCheckIns,
      lateCheckIns: lateCheckIns
    };
  },

  // 显示成就弹窗
  showAchievementModal() {
    setTimeout(() => {
      this.setData({ showAchievementModal: true });
    }, 500);
  },

  // 关闭成就弹窗
  closeAchievementModal() {
    this.setData({ showAchievementModal: false, newAchievements: [] });
  },

  // 阻止事件冒泡
  preventClose() {
    // 什么都不做，阻止事件冒泡
  },

  // 跳转到习惯管理页
  goToHabits() {
    wx.switchTab({ url: '/pages/habits/habits' });
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadHabits();
    wx.stopPullDownRefresh();
  }
});
