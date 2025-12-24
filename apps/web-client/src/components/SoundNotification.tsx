import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

/**
 * Компонент для воспроизведения звуковых уведомлений
 */
export function SoundNotification() {
  const socketRef = useRef<Socket | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Инициализация WebSocket подключения для получения событий звука
    socketRef.current = io(import.meta.env.VITE_API_URL || 'http://localhost:3001', {
      transports: ['websocket'],
    });

    socketRef.current.on('sound.play', (data: { type: string; sound: string }) => {
      playSound(data.sound);
    });

    // Предзагрузка звуков
    audioRef.current = new Audio();

    return () => {
      socketRef.current?.close();
    };
  }, []);

  const playSound = (soundFile: string) => {
    if (!audioRef.current) return;

    // Отключаем предыдущее воспроизведение
    audioRef.current.pause();
    audioRef.current.currentTime = 0;

    // Загружаем новый звук
    audioRef.current.src = `/sounds/${soundFile}`;
    audioRef.current.volume = 0.7; // 70% громкости

    // Воспроизводим
    audioRef.current.play().catch((error) => {
      console.error('Error playing sound:', error);
    });
  };

  return null; // Компонент не рендерит ничего видимого
}
