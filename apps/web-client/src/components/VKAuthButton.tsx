import { useVKAuth } from '../hooks/useVKAuth';
import { useAuthStore } from '../store/authStore';

export function VKAuthButton() {
  const { isLoaded, isLoading, login, logout, user: vkUser } = useVKAuth();
  const { user, logout: logoutStore } = useAuthStore();

  const handleLogout = () => {
    logout();
    logoutStore();
  };

  if (!isLoaded) {
    return (
      <button className="btn-secondary" disabled>
        Загрузка...
      </button>
    );
  }

  if (user || vkUser) {
    const displayUser = user || vkUser;
    return (
      <div className="flex items-center gap-2">
        {displayUser?.avatar && (
          <img
            src={displayUser.avatar}
            alt={displayUser.firstName || 'User'}
            className="w-8 h-8 rounded-full"
          />
        )}
        <span className="text-sm">{displayUser?.firstName || 'Пользователь'}</span>
        <button onClick={handleLogout} className="text-sm text-gray-500 hover:text-gray-700">
          Выйти
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={login}
      disabled={isLoading}
      className="bg-[#0077FF] hover:bg-[#0066DD] text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
    >
      {isLoading ? 'Вход...' : 'Войти через ВК'}
    </button>
  );
}