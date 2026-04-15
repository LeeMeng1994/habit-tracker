// 添加习惯页
const app = getApp()

const PRESET_LIST = [
  '早起', '早睡', '运动', '跑步', '健身', '读书', '喝水',
  '冥想', '瑜伽', '背单词', '练字', '学英语', '写作',
  '绘画', '拉伸', '散步', '不刷手机', '早读', '写日记'
]

Page({
  data: {
    name: '',
    frequency: 'daily',
    targetPerWeek: 3,
    presetList: PRESET_LIST.map(name => ({ name, selected: false })),
    selectedPresets: [],
    canSave: false
  },

  onLoad() {
    this.updateCanSave()
  },

  updateCanSave() {
    const canSave = this.data.name.trim() || this.data.selectedPresets.length > 0
    this.setData({ canSave })
  },

  onNameInput(e) {
    this.setData({ name: e.detail.value }, () => this.updateCanSave())
  },

  selectFreq(e) {
    this.setData({ frequency: e.currentTarget.dataset.freq })
  },

  adjustTarget(e) {
    const delta = Number(e.currentTarget.dataset.delta)
    const current = this.data.targetPerWeek
    if (delta > 0 && current < 7) {
      this.setData({ targetPerWeek: current + 1 })
    } else if (delta < 0 && current > 1) {
      this.setData({ targetPerWeek: current - 1 })
    }
  },

  // 切换预设选中（多选）
  togglePreset(e) {
    const index = e.currentTarget.dataset.index
    const presetList = [...this.data.presetList]
    presetList[index].selected = !presetList[index].selected
    const selectedPresets = presetList.filter(p => p.selected).map(p => p.name)
    this.setData({ presetList, selectedPresets }, () => this.updateCanSave())
  },

  saveHabit() {
    const name = this.data.name.trim()
    const { frequency, targetPerWeek, selectedPresets } = this.data

    if (!name && selectedPresets.length === 0) return

    let created = 0

    // 手动输入的名称单独创建
    if (name) {
      const exists = app.globalData.habits.find(h => h.name === name)
      if (!exists) {
        app.addHabit(name, frequency, targetPerWeek)
        created++
      }
    }

    // 批量创建选中的预设
    if (selectedPresets.length > 0) {
      selectedPresets.forEach(pname => {
        const exists = app.globalData.habits.find(h => h.name === pname)
        if (!exists) {
          app.addHabit(pname, frequency, targetPerWeek)
          created++
        }
      })
    }

    if (created === 0) {
      wx.showToast({ title: '习惯已存在，无需重复创建', icon: 'none' })
      return
    }

    wx.showToast({ title: `已创建 ${created} 个习惯！`, icon: 'success' })
    setTimeout(() => {
      wx.switchTab({ url: '/pages/home/home' })
    }, 1500)
  }
})
