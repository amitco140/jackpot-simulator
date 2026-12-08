import { createContext, useContext } from 'react';
import { Socket, io } from 'socket.io-client';

export const socket = io('/', {
  path: '/socket.io',
  extraHeaders: {
    Authorization: `Bearer ${localStorage.getItem('token')}`,
  },
});

socket.on('connect', () => {
  console.log('Connected to server');
});

socket.on('connect_error', (err) => {
  console.error(err);
});

const SocketContext = createContext<Socket>(socket);

export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
  return (
    <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
