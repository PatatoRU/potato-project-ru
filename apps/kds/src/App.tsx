import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { KitchenDisplay } from './components/KitchenDisplay';

function App() {
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    // Подключение к WebSocket серверу
    const newSocket = io('http://localhost:3001/kitchen', {
      transports: ['websocket'],
    });

    newSocket.on('connect', () => {
      console.log('Connected to kitchen server');
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from kitchen server');
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  if (!socket) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-2xl text-gray-600">Подключение к серверу...</div>
      </div>
    );
  }

  return <KitchenDisplay socket={socket} />;
}

export default App;
