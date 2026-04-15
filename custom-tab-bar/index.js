Component({
  data: {
    selected: 0,
    list: [
      { text: '首页', iconText: '🏠' },
      { text: '添加', iconText: '➕' },
      { text: '统计', iconText: '📊' }
    ]
  },

  methods: {
    onTabTap(e) {
      const index = Number(e.currentTarget.dataset.index)
      if (index === this.data.selected) return
      const paths = ['pages/home/home', 'pages/add/add', 'pages/detail/detail']
      wx.switchTab({ url: `/${paths[index]}` })
    }
  },

  attached() {
    const pages = getCurrentPages()
    if (!pages.length) return
    const cur = `/${pages[pages.length - 1].route}`
    const idx = ['pages/home/home', 'pages/add/add', 'pages/detail/detail'].indexOf(cur)
    if (idx !== -1) this.setData({ selected: idx })
  },

  show() {
    const pages = getCurrentPages()
    if (!pages.length) return
    const cur = `/${pages[pages.length - 1].route}`
    const idx = ['pages/home/home', 'pages/add/add', 'pages/detail/detail'].indexOf(cur)
    if (idx !== -1) this.setData({ selected: idx })
  }
})
