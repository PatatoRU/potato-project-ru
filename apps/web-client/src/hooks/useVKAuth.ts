import { useState, useEffect } from 'react';

declare global {
  interface Window {
    VK: any;
  }
}

export function useVKAuth() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Загрузка VK SDK
    const script = document.createElement('script');
    script.src = 'https://vk.com/js/api/openapi.js?169';
    script.async = true;
    script.onload = () => {
      window.VK.init({
        apiId: Number(import.meta.env.VITE_VK_APP_ID) || 0,
      });
      setIsLoaded(true);
    };
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(script);
    };
  }, []);

  const login = () => {
    if (!isLoaded || !window.VK) {
      console.error('VK SDK not loaded');
      return;
    }

    setIsLoading(true);
    window.VK.Auth.login((response: any) => {
      if (response.session) {
        // Получаем данные пользователя
        window.VK.Api.call(
          'users.get',
          {
            fields: 'photo_200,email',
          },
          (data: any) => {
            if (data.response && data.response[0]) {
              const vkUser = data.response[0];
              // Отправляем на backend для создания/обновления пользователя
              authenticateWithBackend(vkUser, response.session.access_token);
            }
          }
        );
      }
      setIsLoading(false);
    });
  };

  const authenticateWithBackend = async (vkUser: any, accessToken: string) => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const response = await fetch(`${apiUrl}/api/v1/auth/vk`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          vkId: String(vkUser.id),
          email: vkUser.email,
          firstName: vkUser.first_name,
          lastName: vkUser.last_name,
          avatar: vkUser.photo_200,
          accessToken,
        }),
      });

      const data = await response.json();
      if (data.access_token) {
        const authStore = await import('../store/authStore');
        authStore.useAuthStore.getState().setToken(data.access_token);
        authStore.useAuthStore.getState().setUser(data.user);
        setUser(data.user);
      }
    } catch (error) {
      console.error('VK authentication error:', error);
    }
  };

  const logout = () => {
    if (window.VK) {
      window.VK.Auth.logout();
    }
    localStorage.removeItem('token');
    setUser(null);
  };

  return {
    isLoaded,
    user,
    isLoading,
    login,
    logout,
  };
}
