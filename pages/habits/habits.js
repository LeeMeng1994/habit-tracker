const storage = require('../../utils/storage.js');
const reminder = require('../../utils/reminder.js');

Page({
  data: {
    habits: [],
    showAddModal: false,
    showReminderModal: false,
    newHabitName: '',
    newHabitIcon: '✓',
    icons: ['✓', '💪', '📚', '💧', '🏃', '🧘', '🎸', '💊', '🥗', '💤', '🦷', '🧹'],
    editingHabit: null,
    reminderTime: '09:00',
    reminderEnabled: false
  },

  onLoad() {
    this.loadHabits();
  },

  onShow() {
    this.loadHabits();
  },

  // 加载习惯列表
  loadHabits() {
    const habits = storage.getHabits();
    const habitsWithStats = habits.map(habit => {
      const reminderData = reminder.getReminder(habit.id);
      return {
        ...habit,
        streak: storage.getStreak(habit.id),
        totalCheckIns: habit.checkIns.length,
        reminder: reminderData
      };
    });
    this.setData({ habits: habitsWithStats });
  },

  // 显示添加弹窗
  showAddModal() {
    this.setData({
      showAddModal: true,
      newHabitName: '',
      newHabitIcon: '✓',
      editingHabit: null
    });
  },

  // 显示编辑弹窗
  showEditModal(e) {
    const { id } = e.currentTarget.dataset;
    const habit = this.data.habits.find(h => h.id === id);
    if (habit) {
      this.setData({
        showAddModal: true,
        newHabitName: habit.name,
        newHabitIcon: habit.icon || '✓',
        editingHabit: habit
      });
    }
  },

  // 显示提醒设置弹窗
  showReminderModal(e) {
    const { id } = e.currentTarget.dataset;
    const habit = this.data.habits.find(h => h.id === id);
    if (habit) {
      const reminderData = reminder.getReminder(id);
      this.setData({
        showReminderModal: true,
        editingHabit: habit,
        reminderTime: reminderData ? reminderData.time : '09:00',
        reminderEnabled: reminderData ? reminderData.enabled : false
      });
    }
  },

  // 关闭弹窗
  closeModal() {
    this.setData({ 
      showAddModal: false,
      showReminderModal: false
    });
  },

  // 输入习惯名称
  onNameInput(e) {
    this.setData({ newHabitName: e.detail.value });
  },

  // 选择图标
  selectIcon(e) {
    const { icon } = e.currentTarget.dataset;
    this.setData({ newHabitIcon: icon });
  },

  // 选择提醒时间
  onTimeChange(e) {
    this.setData({ reminderTime: e.detail.value });
  },

  // 切换提醒开关
  toggleReminder(e) {
    this.setData({ reminderEnabled: e.detail.value });
  },

  // 保存习惯
  saveHabit() {
    const { newHabitName, newHabitIcon, editingHabit } = this.data;
    
    if (!newHabitName.trim()) {
      wx.showToast({ title: '请输入习惯名称', icon: 'none' });
      return;
    }

    if (editingHabit) {
      // 更新
      storage.updateHabit(editingHabit.id, {
        name: newHabitName.trim(),
        icon: newHabitIcon
      });
      wx.showToast({ title: '更新成功', icon: 'success' });
    } else {
      // 新增
      storage.addHabit({
        name: newHabitName.trim(),
        icon: newHabitIcon
      });
      wx.showToast({ title: '添加成功', icon: 'success' });
    }

    this.setData({ showAddModal: false });
    this.loadHabits();
  },

  // 保存提醒设置
  saveReminder() {
    const { editingHabit, reminderTime, reminderEnabled } = this.data;
    if (!editingHabit) return;

    reminder.setReminder(editingHabit.id, reminderTime, reminderEnabled);
    
    wx.showToast({ 
      title: reminderEnabled ? '提醒已开启' : '提醒已关闭', 
      icon: 'success' 
    });
    
    this.setData({ showReminderModal: false });
    this.loadHabits();
  },

  // 删除习惯
  deleteHabit(e) {
    const { id } = e.currentTarget.dataset;
    wx.showModal({
      title: '确认删除',
      content: '删除后数据将无法恢复，是否继续？',
      success: (res) => {
        if (res.confirm) {
          storage.deleteHabit(id);
          reminder.removeReminder(id);
          wx.showToast({ title: '删除成功', icon: 'success' });
          this.loadHabits();
        }
      }
    });
  }
});
