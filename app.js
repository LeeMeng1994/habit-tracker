// 习惯打卡 App
const STORAGE_KEY = 'habits_data'

// 获取所有习惯
function getHabits() {
  const data = wx.getStorageSync(STORAGE_KEY)
  return data ? JSON.parse(data) : []
}

// 保存所有习惯
function saveHabits(habits) {
  wx.setStorageSync(STORAGE_KEY, JSON.stringify(habits))
}

// 获取今日日期字符串 YYYY-MM-DD
function todayStr() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// 获取某个日期所在周的周一日期
function getWeekStart(dateStr) {
  const d = new Date(dateStr)
  const day = d.getDay() || 7
  d.setDate(d.getDate() - day + 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// 获取连续打卡天数
function getStreak(checkins) {
  const sorted = [...checkins].sort().reverse()
  const today = todayStr()
  let streak = 0
  let cursor = new Date(today)

  for (const date of sorted) {
    const cursorStr = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`
    if (date === cursorStr) {
      streak++
      cursor.setDate(cursor.getDate() - 1)
    } else {
      // 允许今天还没打卡，但从昨天开始往前算
      cursor.setDate(cursor.getDate() - 1)
      const newCursorStr = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`
      if (date === newCursorStr) {
        streak++
        cursor.setDate(cursor.getDate() - 1)
      } else {
        break
      }
    }
  }
  return streak
}

// 获取本周打卡次数
function getWeekCheckins(checkins) {
  const weekStart = getWeekStart(todayStr())
  return checkins.filter(d => d >= weekStart).length
}

// 获取本月打卡次数
function getMonthCheckins(checkins) {
  const today = todayStr()
  return checkins.filter(d => d.startsWith(today.substring(0, 7))).length
}

App({
  globalData: {
    habits: [],
    todayStr: todayStr()
  },

  onLaunch() {
    this.loadHabits()
  },

  loadHabits() {
    this.globalData.habits = getHabits()
  },

  saveHabits(habits) {
    this.globalData.habits = habits
    saveHabits(habits)
  },

  addHabit(name, frequency, targetPerWeek) {
    const habits = getHabits()
    habits.push({
      id: Date.now(),
      name,
      frequency,          // 'daily' | 'weekly'
      targetPerWeek: frequency === 'weekly' ? targetPerWeek : 7,
      createdAt: todayStr(),
      checkins: [],
      archived: false
    })
    this.saveHabits(habits)
  },

  checkin(habitId) {
    const habits = getHabits()
    const today = todayStr()
    const habit = habits.find(h => h.id === habitId)
    if (!habit) return false
    if (!habit.checkins.includes(today)) {
      habit.checkins.push(today)
      habit.checkins.sort()
      this.saveHabits(habits)
      return true
    }
    return false
  },

  deleteHabit(habitId) {
    const habits = getHabits().filter(h => h.id !== habitId)
    this.saveHabits(habits)
  },

  getHabit(id) {
    return getHabits().find(h => h.id === id)
  }
})
