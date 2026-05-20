const storage = require('../../utils/storage.js');
const achievement = require('../../utils/achievement.js');

Page({
  data: {
    habits: [],
    selectedHabit: null,
    currentYear: new Date().getFullYear(),
    currentMonth: new Date().getMonth() + 1,
    monthData: {},
    calendarDays: [],
    weekDays: ['日', '一', '二', '三', '四', '五', '六'],
    stats: {
      totalCheckIns: 0,
      currentStreak: 0,
      longestStreak: 0,
      completionRate: 0
    },
    achievements: [],
    achievementStats: {}
  },

  onLoad() {
    this.loadHabits();
    this.loadAchievements();
  },

  onShow() {
    this.loadHabits();
    this.loadAchievements();
  },

  // 加载习惯列表
  loadHabits() {
    const habits = storage.getHabits();
    this.setData({ habits });
    
    if (habits.length > 0 && !this.data.selectedHabit) {
      this.selectHabit({ currentTarget: { dataset: { id: habits[0].id } } });
    } else if (this.data.selectedHabit) {
      this.updateStats();
    }
  },

  // 加载成就
  loadAchievements() {
    const achievements = achievement.getAllAchievements();
    const stats = achievement.getAchievementStats();
    this.setData({ 
      achievements,
      achievementStats: stats
    });
  },

  // 选择习惯
  selectHabit(e) {
    const { id } = e.currentTarget.dataset;
    const habit = this.data.habits.find(h => h.id === id);
    if (habit) {
      this.setData({ selectedHabit: habit });
      this.updateStats();
    }
  },

  // 更新统计数据
  updateStats() {
    const { selectedHabit, currentYear, currentMonth } = this.data;
    if (!selectedHabit) return;

    // 获取本月打卡数据
    const monthData = storage.getMonthData(selectedHabit.id, currentYear, currentMonth);
    
    // 计算统计数据
    const totalCheckIns = selectedHabit.checkIns.length;
    const currentStreak = storage.getStreak(selectedHabit.id);
    const longestStreak = this.calculateLongestStreak(selectedHabit.checkIns);
    
    // 计算本月完成率
    const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();
    const completedDays = Object.keys(monthData).length;
    const completionRate = Math.round((completedDays / daysInMonth) * 100);

    this.setData({
      monthData,
      stats: {
        totalCheckIns,
        currentStreak,
        longestStreak,
        completionRate
      }
    });

    this.generateCalendar();
  },

  // 计算最长连续天数
  calculateLongestStreak(checkIns) {
    if (!checkIns.length) return 0;
    
    const sorted = checkIns.sort();
    let maxStreak = 1;
    let currentStreak = 1;
    
    for (let i = 1; i < sorted.length; i++) {
      const prev = new Date(sorted[i - 1]);
      const curr = new Date(sorted[i]);
      const diff = (curr - prev) / (1000 * 60 * 60 * 24);
      
      if (diff === 1) {
        currentStreak++;
        maxStreak = Math.max(maxStreak, currentStreak);
      } else {
        currentStreak = 1;
      }
    }
    
    return maxStreak;
  },

  // 生成日历
  generateCalendar() {
    const { currentYear, currentMonth, monthData } = this.data;
    
    const firstDay = new Date(currentYear, currentMonth - 1, 1);
    const lastDay = new Date(currentYear, currentMonth, 0);
    const daysInMonth = lastDay.getDate();
    const startWeekDay = firstDay.getDay();
    
    const calendarDays = [];
    
    // 空白占位
    for (let i = 0; i < startWeekDay; i++) {
      calendarDays.push({ day: '', checked: false, empty: true });
    }
    
    // 日期
    for (let day = 1; day <= daysInMonth; day++) {
      calendarDays.push({
        day,
        checked: !!monthData[day],
        empty: false
      });
    }
    
    this.setData({ calendarDays });
  },

  // 切换月份
  prevMonth() {
    let { currentYear, currentMonth } = this.data;
    currentMonth--;
    if (currentMonth < 1) {
      currentMonth = 12;
      currentYear--;
    }
    this.setData({ currentYear, currentMonth });
    this.updateStats();
  },

  nextMonth() {
    let { currentYear, currentMonth } = this.data;
    currentMonth++;
    if (currentMonth > 12) {
      currentMonth = 1;
      currentYear++;
    }
    this.setData({ currentYear, currentMonth });
    this.updateStats();
  }
});
