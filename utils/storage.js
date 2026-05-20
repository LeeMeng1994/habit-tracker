// 本地存储工具类
const STORAGE_KEY = 'habit_tracker_data';

// 获取所有习惯数据
function getHabits() {
  try {
    const data = wx.getStorageSync(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('读取习惯数据失败', e);
    return [];
  }
}

// 保存习惯数据
function saveHabits(habits) {
  try {
    wx.setStorageSync(STORAGE_KEY, JSON.stringify(habits));
    return true;
  } catch (e) {
    console.error('保存习惯数据失败', e);
    return false;
  }
}

// 添加新习惯
function addHabit(habit) {
  const habits = getHabits();
  habit.id = Date.now().toString();
  habit.createdAt = new Date().toISOString();
  habit.checkIns = [];
  habits.push(habit);
  return saveHabits(habits);
}

// 更新习惯
function updateHabit(habitId, updates) {
  const habits = getHabits();
  const index = habits.findIndex(h => h.id === habitId);
  if (index !== -1) {
    habits[index] = { ...habits[index], ...updates };
    return saveHabits(habits);
  }
  return false;
}

// 删除习惯
function deleteHabit(habitId) {
  const habits = getHabits();
  const filtered = habits.filter(h => h.id !== habitId);
  return saveHabits(filtered);
}

// 打卡
function checkIn(habitId, date) {
  const habits = getHabits();
  const habit = habits.find(h => h.id === habitId);
  if (!habit) return false;
  
  const checkInDate = date || formatDate(new Date());
  if (!habit.checkIns.includes(checkInDate)) {
    habit.checkIns.push(checkInDate);
    return saveHabits(habits);
  }
  return true;
}

// 取消打卡
function uncheckIn(habitId, date) {
  const habits = getHabits();
  const habit = habits.find(h => h.id === habitId);
  if (!habit) return false;
  
  const checkInDate = date || formatDate(new Date());
  habit.checkIns = habit.checkIns.filter(d => d !== checkInDate);
  return saveHabits(habits);
}

// 检查某天是否打卡
function isCheckedIn(habitId, date) {
  const habits = getHabits();
  const habit = habits.find(h => h.id === habitId);
  if (!habit) return false;
  
  const checkInDate = date || formatDate(new Date());
  return habit.checkIns.includes(checkInDate);
}

// 获取连续打卡天数
function getStreak(habitId) {
  const habits = getHabits();
  const habit = habits.find(h => h.id === habitId);
  if (!habit || !habit.checkIns.length) return 0;
  
  const sorted = habit.checkIns.sort().reverse();
  let streak = 0;
  let currentDate = new Date();
  
  for (const dateStr of sorted) {
    const date = new Date(dateStr);
    const diffDays = Math.floor((currentDate - date) / (1000 * 60 * 60 * 24));
    if (diffDays === streak) {
      streak++;
      currentDate = date;
    } else {
      break;
    }
  }
  
  return streak;
}

// 获取本月打卡数据（用于热力图）
function getMonthData(habitId, year, month) {
  const habits = getHabits();
  const habit = habits.find(h => h.id === habitId);
  if (!habit) return {};
  
  const monthStr = `${year}-${String(month).padStart(2, '0')}`;
  const monthCheckIns = habit.checkIns.filter(d => d.startsWith(monthStr));
  
  const data = {};
  monthCheckIns.forEach(date => {
    const day = parseInt(date.split('-')[2]);
    data[day] = true;
  });
  
  return data;
}

// 格式化日期
function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// 获取今日日期
function getToday() {
  return formatDate(new Date());
}

// 获取本周打卡统计
function getWeekStats(habitId) {
  const habits = getHabits();
  const habit = habits.find(h => h.id === habitId);
  if (!habit) return { completed: 0, total: 7 };
  
  const today = new Date();
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - today.getDay());
  
  let completed = 0;
  for (let i = 0; i < 7; i++) {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + i);
    if (habit.checkIns.includes(formatDate(date))) {
      completed++;
    }
  }
  
  return { completed, total: 7 };
}

module.exports = {
  getHabits,
  saveHabits,
  addHabit,
  updateHabit,
  deleteHabit,
  checkIn,
  uncheckIn,
  isCheckedIn,
  getStreak,
  getMonthData,
  formatDate,
  getToday,
  getWeekStats
};
