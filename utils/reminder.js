// 提醒设置工具类
const REMINDER_KEY = 'habit_reminders';
const REMINDER_CHECKED_KEY = 'habit_reminders_checked_today';

// 获取所有提醒设置
function getReminders() {
  try {
    const data = wx.getStorageSync(REMINDER_KEY);
    return data ? JSON.parse(data) : {};
  } catch (e) {
    return {};
  }
}

// 保存提醒设置
function saveReminders(reminders) {
  try {
    wx.setStorageSync(REMINDER_KEY, JSON.stringify(reminders));
    return true;
  } catch (e) {
    return false;
  }
}

// 设置习惯提醒
function setReminder(habitId, time, enabled = true) {
  const reminders = getReminders();
  reminders[habitId] = { time, enabled };
  return saveReminders(reminders);
}

// 取消提醒
function removeReminder(habitId) {
  const reminders = getReminders();
  delete reminders[habitId];
  return saveReminders(reminders);
}

// 获取提醒状态
function getReminder(habitId) {
  const reminders = getReminders();
  return reminders[habitId] || null;
}

// 获取今天已提醒的记录
function getTodayCheckedReminders() {
  try {
    const today = new Date().toDateString();
    const data = wx.getStorageSync(REMINDER_CHECKED_KEY);
    const record = data ? JSON.parse(data) : {};
    return record.date === today ? record.times : {};
  } catch (e) {
    return {};
  }
}

// 标记今天已提醒
function markReminderChecked(habitId, time) {
  try {
    const today = new Date().toDateString();
    const times = getTodayCheckedReminders();
    times[`${habitId}_${time}`] = true;
    wx.setStorageSync(REMINDER_CHECKED_KEY, JSON.stringify({
      date: today,
      times: times
    }));
  } catch (e) {
    console.error('标记提醒失败', e);
  }
}

// 检查今天是否已经提醒过
function isReminderCheckedToday(habitId, time) {
  const times = getTodayCheckedReminders();
  return !!times[`${habitId}_${time}`];
}

// 请求订阅消息授权
function requestSubscribeMessage() {
  return new Promise((resolve) => {
    wx.requestSubscribeMessage({
      tmplIds: ['YOUR_TEMPLATE_ID'], // 需要替换为实际的模板ID
      success: (res) => {
        resolve(res['YOUR_TEMPLATE_ID'] === 'accept');
      },
      fail: () => {
        resolve(false);
      }
    });
  });
}

// 检查并触发提醒（应在小程序启动或页面显示时调用）
function checkReminders() {
  const reminders = getReminders();
  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  
  let hasReminder = false;
  
  Object.keys(reminders).forEach(habitId => {
    const reminder = reminders[habitId];
    // 检查是否启用、时间匹配、今天未提醒过、今天未打卡
    if (reminder.enabled && 
        reminder.time === currentTime && 
        !isReminderCheckedToday(habitId, currentTime)) {
      
      const storage = require('./storage.js');
      if (!storage.isCheckedIn(habitId)) {
        hasReminder = true;
        markReminderChecked(habitId, currentTime);
        
        wx.showModal({
          title: '打卡提醒',
          content: '该打卡了，坚持就是胜利！',
          confirmText: '去打卡',
          cancelText: '稍后',
          success: (res) => {
            if (res.confirm) {
              wx.switchTab({ url: '/pages/index/index' });
            }
          }
        });
      }
    }
  });
  
  return hasReminder;
}

// 清理过期的提醒记录（每天首次调用时自动清理）
function cleanExpiredReminders() {
  try {
    const data = wx.getStorageSync(REMINDER_CHECKED_KEY);
    if (data) {
      const record = JSON.parse(data);
      const today = new Date().toDateString();
      if (record.date !== today) {
        wx.removeStorageSync(REMINDER_CHECKED_KEY);
      }
    }
  } catch (e) {
    console.error('清理过期提醒记录失败', e);
  }
}

module.exports = {
  getReminders,
  saveReminders,
  setReminder,
  removeReminder,
  getReminder,
  requestSubscribeMessage,
  checkReminders,
  cleanExpiredReminders
};
