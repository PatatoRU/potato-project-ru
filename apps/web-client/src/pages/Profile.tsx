import { useAuthStore } from '../store/authStore';
import { useRewardsStore } from '../store/rewardsStore';
import { VKAuthButton } from '../components/VKAuthButton';

export function Profile() {
  const { user } = useAuthStore();
  const { rewards } = useRewardsStore();

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-6 text-center">
          <h1 className="text-2xl font-heading font-bold text-dark mb-4">
            Войдите в аккаунт
          </h1>
          <p className="text-gray-600 mb-6">
            Войдите, чтобы видеть свой профиль и накопленные баллы
          </p>
          <VKAuthButton />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 pb-24">
      <h1 className="text-4xl font-heading font-bold text-dark mb-8">Профиль</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Информация о пользователе */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-heading font-bold text-dark mb-4">
            Личная информация
          </h2>
          {user.avatar && (
            <img
              src={user.avatar}
              alt={user.firstName}
              className="w-24 h-24 rounded-full mb-4"
            />
          )}
          <div className="space-y-2">
            <div>
              <span className="text-gray-600">Имя: </span>
              <span className="font-medium">
                {user.firstName} {user.lastName}
              </span>
            </div>
            <div>
              <span className="text-gray-600">Email: </span>
              <span className="font-medium">{user.email}</span>
            </div>
          </div>
        </div>

        {/* Бонусные баллы */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-heading font-bold text-dark mb-4">
            Бонусные баллы
          </h2>
          <div className="text-center mb-6">
            <div className="text-5xl font-bold text-primary mb-2">
              {user.bonusPoints}
            </div>
            <p className="text-gray-600">баллов на счету</p>
          </div>

          {/* Следующие награды */}
          <div>
            <h3 className="font-semibold text-dark mb-3">Следующие награды:</h3>
            <div className="space-y-2">
              {rewards
                .filter((r) => r.points > user.bonusPoints)
                .slice(0, 3)
                .map((reward) => (
                  <div
                    key={reward.points}
                    className="flex items-center gap-3 p-2 bg-gray-50 rounded"
                  >
                    <span className="text-2xl">{reward.icon || '🎁'}</span>
                    <div className="flex-1">
                      <div className="font-medium text-dark">{reward.title}</div>
                      <div className="text-sm text-gray-600">
                        {reward.points - user.bonusPoints} баллов до награды
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}