// 成就系统工具类
const ACHIEVEMENT_KEY = 'habit_achievements';

// 成就定义
const ACHIEVEMENTS = [
  {
    id: 'first_checkin',
    name: '初次打卡',
    desc: '完成第一次打卡',
    icon: '🎯',
    condition: (stats) => stats.totalCheckIns >= 1
  },
  {
    id: 'streak_3',
    name: '三连冠',
    desc: '连续打卡3天',
    icon: '🔥',
    condition: (stats) => stats.currentStreak >= 3
  },
  {
    id: 'streak_7',
    name: '周冠军',
    desc: '连续打卡7天',
    icon: '⭐',
    condition: (stats) => stats.currentStreak >= 7
  },
  {
    id: 'streak_30',
    name: '月度达人',
    desc: '连续打卡30天',
    icon: '🏆',
    condition: (stats) => stats.currentStreak >= 30
  },
  {
    id: 'streak_100',
    name: '百日筑基',
    desc: '连续打卡100天',
    icon: '👑',
    condition: (stats) => stats.currentStreak >= 100
  },
  {
    id: 'total_10',
    name: '初出茅庐',
    desc: '累计打卡10次',
    icon: '🌱',
    condition: (stats) => stats.totalCheckIns >= 10
  },
  {
    id: 'total_50',
    name: '持之以恒',
    desc: '累计打卡50次',
    icon: '🌿',
    condition: (stats) => stats.totalCheckIns >= 50
  },
  {
    id: 'total_100',
    name: '百炼成钢',
    desc: '累计打卡100次',
    icon: '🌳',
    condition: (stats) => stats.totalCheckIns >= 100
  },
  {
    id: 'total_365',
    name: '年度传奇',
    desc: '累计打卡365次',
    icon: '🌍',
    condition: (stats) => stats.totalCheckIns >= 365
  },
  {
    id: 'perfect_week',
    name: '完美一周',
    desc: '单周完成率100%',
    icon: '💎',
    condition: (stats) => stats.weeklyCompletion === 100
  },
  {
    id: 'early_bird',
    name: '早起的鸟儿',
    desc: '早上8点前完成打卡',
    icon: '🐦',
    condition: (stats) => stats.earlyCheckIns >= 1
  },
  {
    id: 'night_owl',
    name: '夜猫子',
    desc: '晚上10点后完成打卡',
    icon: '🦉',
    condition: (stats) => stats.lateCheckIns >= 1
  }
];

// 获取已解锁成就
function getUnlockedAchievements() {
  try {
    const data = wx.getStorageSync(ACHIEVEMENT_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

// 保存已解锁成就
function saveUnlockedAchievements(achievements) {
  try {
    wx.setStorageSync(ACHIEVEMENT_KEY, JSON.stringify(achievements));
    return true;
  } catch (e) {
    return false;
  }
}

// 检查并解锁新成就
function checkAchievements(stats) {
  const unlocked = getUnlockedAchievements();
  const newAchievements = [];
  
  ACHIEVEMENTS.forEach(achievement => {
    if (!unlocked.includes(achievement.id) && achievement.condition(stats)) {
      unlocked.push(achievement.id);
      newAchievements.push(achievement);
    }
  });
  
  if (newAchievements.length > 0) {
    saveUnlockedAchievements(unlocked);
  }
  
  return newAchievements;
}

// 获取所有成就状态
function getAllAchievements() {
  const unlocked = getUnlockedAchievements();
  return ACHIEVEMENTS.map(achievement => ({
    ...achievement,
    unlocked: unlocked.includes(achievement.id)
  }));
}

// 获取成就统计
function getAchievementStats() {
  const unlocked = getUnlockedAchievements();
  return {
    total: ACHIEVEMENTS.length,
    unlocked: unlocked.length,
    progress: Math.round((unlocked.length / ACHIEVEMENTS.length) * 100)
  };
}

module.exports = {
  ACHIEVEMENTS,
  getUnlockedAchievements,
  saveUnlockedAchievements,
  checkAchievements,
  getAllAchievements,
  getAchievementStats
};
