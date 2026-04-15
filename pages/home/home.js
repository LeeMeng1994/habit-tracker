// 首页 - 习惯列表
const app = getApp()

const PRESET_LIST = [
  '早起', '早睡', '运动', '跑步', '健身', '读书', '喝水',
  '冥想', '瑜伽', '背单词', '练字', '学英语', '写作',
  '绘画', '拉伸', '散步', '不刷手机', '早读', '写日记'
]

function todayStr() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function getWeekdayStr() {
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return days[new Date().getDay()]
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 5) return '夜深了，注意休息'
  if (h < 11) return '早上好，今天也要加油'
  if (h < 13) return '中午好，休息一下吧'
  if (h < 17) return '下午好，保持专注'
  if (h < 21) return '晚上好，充实的一天'
  return '夜深了，早点休息'
}

function getWeekStart(dateStr) {
  const d = new Date(dateStr)
  const day = d.getDay() || 7
  d.setDate(d.getDate() - day + 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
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
      if (sorted.includes(s2)) { streak++; cursor.setDate(cursor.getDate() - 1) }
      else break
    } else break
  }
  return streak
}

Page({
  data: {
    greeting: '',
    dateStr: '',
    habits: [],
    doneCount: 0,
    totalCount: 0,
    progressPercent: 0,
    delTarget: null,
    // 快速添加
    presetList: PRESET_LIST.map(name => ({ name, selected: false })),
    selectedPresets: [],
    showQuickDone: false,
    lastCreatedCount: 0
  },

  onShow() {
    this.refreshData()
  },

  refreshData() {
    const today = todayStr()
    const weekStart = getWeekStart(today)
    const habits = app.globalData.habits.map(h => ({
      ...h,
      checkedToday: h.checkins.includes(today),
      streak: calcStreak(h.checkins),
      weekDone: h.checkins.filter(d => d >= weekStart).length
    }))

    const doneCount = habits.filter(h => h.checkedToday).length
    const totalCount = habits.length
    const progressPercent = totalCount > 0 ? Math.round(doneCount / totalCount * 100) : 0

    this.setData({
      greeting: getGreeting(),
      dateStr: `${getWeekdayStr()} ${new Date().getMonth() + 1}月${new Date().getDate()}日`,
      habits,
      doneCount,
      totalCount,
      progressPercent
    })
  },

  // 切换预设选中
  togglePreset(e) {
    const index = e.currentTarget.dataset.index
    const presetList = [...this.data.presetList]
    presetList[index].selected = !presetList[index].selected
    const selectedPresets = presetList.filter(p => p.selected).map(p => p.name)
    this.setData({ presetList, selectedPresets })
  },

  // 批量创建习惯
  batchCreate() {
    const names = this.data.selectedPresets
    if (names.length === 0) return

    names.forEach(name => {
      // 避免重复
      const exists = app.globalData.habits.find(h => h.name === name)
      if (!exists) {
        app.addHabit(name, 'daily', 7)
      }
    })

    const count = names.length
    // 重置选择
    const presetList = this.data.presetList.map(p => ({ ...p, selected: false }))
    app.loadHabits()
    this.refreshData()

    this.setData({
      presetList,
      selectedPresets: [],
      showQuickDone: true,
      lastCreatedCount: count
    })
  },

  // 继续添加
  addMore() {
    this.setData({ showQuickDone: false })
  },

  // 去打卡
  goCheck() {
    this.setData({ showQuickDone: false })
    wx.vibrateShort({ type: 'medium' })
  },

  // 打卡
  doCheckin(e) {
    const id = e.currentTarget.dataset.id
    const index = e.currentTarget.dataset.index
    const habit = this.data.habits[index]
    if (habit.checkedToday) {
      wx.showToast({ title: '今日已打卡', icon: 'none', duration: 1500 })
      return
    }
    const success = app.checkin(id)
    if (success) {
      app.loadHabits()
      this.refreshData()
      wx.vibrateShort({ type: 'medium' })
      wx.showToast({ title: '打卡成功 ✓', icon: 'none', duration: 1500 })
    }
  },

  goDetail(e) {
    wx.navigateTo({ url: `/pages/detail/detail?id=${e.currentTarget.dataset.id}` })
  },

  goAdd() {
    wx.switchTab({ url: '/pages/add/add' })
  },

  onLongPress(e) {
    this.setData({ delTarget: e.currentTarget.dataset.item })
  },

  cancelDelete() {
    this.setData({ delTarget: null })
  },

  confirmDelete() {
    app.deleteHabit(this.data.delTarget.id)
    this.setData({ delTarget: null })
    this.refreshData()
    wx.showToast({ title: '已删除', icon: 'none' })
  }
})
