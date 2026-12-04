import {
  GamificationProfile,
  NewlyAwardedReward,
  XpActivityType,
} from '@codeorbit/shared';
import {
  ACHIEVEMENT_CATALOG,
  evaluateAndUnlockAchievements,
  getAchievementsWithStatusForOwner,
} from './achievements';
import { getStreakForOwner, recordStreakActivity } from './streaks';
import {
  awardXpTransaction,
  calculateLevelInfo,
  getTotalXpForOwner,
  listXpTransactionsForOwner,
} from './xpAndLevels';

export function rewardLearningActivity(params: {
  ownerToken: string;
  activityType: XpActivityType;
  activityId: string;
  xpAmount: number;
  idempotencyKey: string;
  description: string;
  timezone?: string;
  now?: Date;
}): NewlyAwardedReward {
  const beforeTotal = getTotalXpForOwner(params.ownerToken);
  const beforeLevel = calculateLevelInfo(beforeTotal).level;

  const xpRes = awardXpTransaction({
    ownerToken: params.ownerToken,
    activityType: params.activityType,
    activityId: params.activityId,
    xpAmount: params.xpAmount,
    idempotencyKey: params.idempotencyKey,
    description: params.description,
    now: params.now,
  });

  recordStreakActivity({
    ownerToken: params.ownerToken,
    timezone: params.timezone,
    now: params.now,
  });

  const unlockedAchievements = evaluateAndUnlockAchievements(
    params.ownerToken,
    params.now
  );

  const afterTotal = getTotalXpForOwner(params.ownerToken);
  const afterLevel = calculateLevelInfo(afterTotal).level;
  const achXp = unlockedAchievements.reduce((s, a) => s + a.xpReward, 0);

  return {
    xpAwarded: xpRes.xpAwarded + achXp,
    newTotalXp: afterTotal,
    leveledUp: afterLevel > beforeLevel,
    newLevel: afterLevel,
    unlockedAchievements,
  };
}

export function getGamificationProfileForOwner(
  ownerToken: string
): GamificationProfile {
  const totalXp = getTotalXpForOwner(ownerToken);
  const level = calculateLevelInfo(totalXp);
  const streak = getStreakForOwner(ownerToken);
  const recentTransactions = listXpTransactionsForOwner(ownerToken, 25);
  const achievements = getAchievementsWithStatusForOwner(ownerToken);

  return {
    level,
    streak,
    recentTransactions,
    unlockedAchievementCount: achievements.filter((a) => a.unlocked).length,
    totalAchievementCount: ACHIEVEMENT_CATALOG.length,
  };
}
