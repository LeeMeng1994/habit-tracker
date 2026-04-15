// 统计页
const app = getApp()

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六']

function todayStr() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function getMonthDays(year, month) {
  return new Date(year, month, 0).getDate()
}

function calcStreak(checkins) {
  if (!checkins || checkins.length === 0) return 0
  const sorted = [...checkins].sort().reverse()
  const today = todayStr()
  let streak = 0
  let cursor = new Date(today)
  for (let i = 0; i < 365; i++) {
    const s = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`
    if (sorted.includes(s)) {
      streak++
      cursor.setDate(cursor.getDate() - 1)
    } else if (i === 0) {
      cursor.setDate(cursor.getDate() - 1)
      const s2 = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`
      if (sorted.includes(s2)) {
        streak++
        cursor.setDate(cursor.getDate() - 1)
      } else break
    } else break
  }
  return streak
}

function buildCalendar(habit, year, month) {
  const today = todayStr()
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = getMonthDays(year, month)
  const prefix = `${year}-${String(month + 1).padStart(2, '0')}-`

  const days = []
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${prefix}${String(d).padStart(2, '0')}`
    days.push({
      day: d,
      date: dateStr,
      hasCheckin: habit ? habit.checkins.includes(dateStr) : false,
      isToday: dateStr === today
    })
  }

  return { blankDays: firstDay, days }
}

Page({
  data: {
    weekdays: WEEKDAYS,
    habits: [],
    selectedId: null,
    year: new Date().getFullYear(),
    month: new Date().getMonth(),
    monthLabel: '',
    blankDays: 0,
    days: [],
    currentStats: { totalDays: 0, streak: 0, monthDays: 0, rate: 0 },
    allStats: { totalHabits: 0, totalCheckins: 0, bestStreak: 0, thisMonth: 0 }
  },

  onLoad() {
    this.refresh()
  },

  onShow() {
    this.refresh()
  },

  refresh() {
    const habits = app.globalData.habits
    const today = todayStr()
    const weekStart = `${today.substring(0, 7)}-${String(new Date(today).getDay() === 0 ? 1 : new Date(today).getDate() - new Date(today).getDay() + 1).padStart(2, '0')}`
    // 周一日期简化，直接用函数
    const getWeekStart = (t) => {
      const d = new Date(t)
      const day = d.getDay() || 7
      d.setDate(d.getDate() - day + 1)
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    }
    const weekStartStr = getWeekStart(today)

    // 初始化选中
    let selectedId = this.data.selectedId
    if (!selectedId || !habits.find(h => h.id === selectedId)) {
      selectedId = habits.length > 0 ? habits[0].id : null
    }

    const selectedHabit = habits.find(h => h.id === selectedId)

    // 当前选中习惯的统计数据
    let currentStats = { totalDays: 0, streak: 0, monthDays: 0, rate: 0 }
    if (selectedHabit) {
      const streak = calcStreak(selectedHabit.checkins)
      const totalDays = selectedHabit.checkins.length
      const monthDays = selectedHabit.checkins.filter(d => d.startsWith(today.substring(0, 7))).length
      const rate = selectedHabit.frequency === 'daily'
        ? Math.round((monthDays / new Date().getDate()) * 100)
        : Math.round((monthDays / selectedHabit.targetPerWeek / ((new Date().getDate() - 1) / 7 + 1)) * 100)
      currentStats = { totalDays, streak, monthDays, rate: Math.min(100, rate) }
    }

    // 全局统计
    let bestStreak = 0
    let totalCheckins = 0
    habits.forEach(h => {
      const s = calcStreak(h.checkins)
      if (s > bestStreak) bestStreak = s
      totalCheckins += h.checkins.length
    })
    const thisMonth = habits.reduce((sum, h) => {
      return sum + h.checkins.filter(d => d.startsWith(today.substring(0, 7))).length
    }, 0)

    // 日历
    const { blankDays, days } = buildCalendar(selectedHabit, this.data.year, this.data.month)
    const monthLabel = `${this.data.year}年${this.data.month + 1}月`

    this.setData({
      habits,
      selectedId,
      blankDays,
      days,
      monthLabel,
      currentStats,
      allStats: { totalHabits: habits.length, totalCheckins, bestStreak, thisMonth }
    })
  },

  selectHabit(e) {
    this.setData({ selectedId: e.currentTarget.dataset.id }, () => this.refresh())
  },

  prevMonth() {
    let y = this.data.year, m = this.data.month
    if (m === 0) { y--; m = 11 } else m--
    this.setData({ year: y, month: m }, () => this.buildCal())
  },

  nextMonth() {
    let y = this.data.year, m = this.data.month
    if (m === 11) { y++; m = 0 } else m++
    this.setData({ year: y, month: m }, () => this.buildCal())
  },

  buildCal() {
    const habit = app.globalData.habits.find(h => h.id === this.data.selectedId)
    const { blankDays, days } = buildCalendar(habit, this.data.year, this.data.month)
    const monthLabel = `${this.data.year}年${this.data.month + 1}月`
    this.setData({ blankDays, days, monthLabel })
  }
})
