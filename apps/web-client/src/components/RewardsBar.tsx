import { useMemo } from 'react';

interface Reward {
  points: number;
  title: string;
  description: string;
  icon?: string;
  achieved?: boolean;
}

interface RewardsBarProps {
  currentPoints: number;
  rewards: Reward[];
}

export function RewardsBar({ currentPoints, rewards }: RewardsBarProps) {
  const sortedRewards = useMemo(() => {
    return [...rewards].sort((a, b) => a.points - b.points);
  }, [rewards]);

  const nextReward = useMemo(() => {
    return sortedRewards.find((reward) => reward.points > currentPoints && !reward.achieved);
  }, [sortedRewards, currentPoints]);

  const progress = useMemo(() => {
    if (!nextReward) return 100;
    const prevReward = sortedRewards
      .reverse()
      .find((r) => r.points <= currentPoints);
    const prevPoints = prevReward?.points || 0;
    const range = nextReward.points - prevPoints;
    const progressPoints = currentPoints - prevPoints;
    return Math.min(100, (progressPoints / range) * 100);
  }, [currentPoints, nextReward, sortedRewards]);

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-40">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium text-dark">
                Бонусных баллов: <span className="text-primary font-bold">{currentPoints}</span>
              </span>
              {nextReward && (
                <span className="text-xs text-gray-500">
                  До следующего подарка: {nextReward.points - currentPoints} баллов
                </span>
              )}
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-primary to-accent h-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2" style={{ maxWidth: '300px' }}>
            {sortedRewards.slice(0, 5).map((reward) => (
              <div
                key={reward.points}
                className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center border-2 ${
                  reward.points <= currentPoints || reward.achieved
                    ? 'bg-accent border-accent text-white'
                    : 'bg-gray-100 border-gray-300 text-gray-400'
                }`}
                title={`${reward.title} - ${reward.points} баллов`}
              >
                {reward.icon || '🎁'}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
