import { create } from 'zustand';

export interface Reward {
  points: number;
  title: string;
  description: string;
  icon?: string;
  achieved?: boolean;
}

interface RewardsState {
  rewards: Reward[];
  setRewards: (rewards: Reward[]) => void;
  addReward: (reward: Reward) => void;
  updateReward: (points: number, reward: Partial<Reward>) => void;
}

const defaultRewards: Reward[] = [
  {
    points: 100,
    title: 'Скидка 5%',
    description: 'Получите скидку 5% на следующий заказ',
    icon: '🎁',
  },
  {
    points: 300,
    title: 'Скидка 10%',
    description: 'Получите скидку 10% на следующий заказ',
    icon: '🎉',
  },
  {
    points: 500,
    title: 'Бесплатный напиток',
    description: 'Получите любой напиток бесплатно',
    icon: '🥤',
  },
  {
    points: 1000,
    title: 'Скидка 20%',
    description: 'Получите скидку 20% на следующий заказ',
    icon: '🎊',
  },
  {
    points: 2000,
    title: 'Бесплатное блюдо',
    description: 'Выберите любое блюдо до 500₽ бесплатно',
    icon: '🍔',
  },
];

export const useRewardsStore = create<RewardsState>((set) => ({
  rewards: defaultRewards,
  setRewards: (rewards) => set({ rewards }),
  addReward: (reward) =>
    set((state) => ({
      rewards: [...state.rewards, reward].sort((a, b) => a.points - b.points),
    })),
  updateReward: (points, reward) =>
    set((state) => ({
      rewards: state.rewards.map((r) =>
        r.points === points ? { ...r, ...reward } : r
      ),
    })),
}));
