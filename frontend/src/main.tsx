import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './styles.css';
import { BrowserRouter } from 'react-router-dom';
import { UserProvider } from './contexts/UserContext.tsx';
import { SocketProvider } from './contexts/SocketContext.tsx';

import { SoundProvider } from './contexts/SoundContext.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <UserProvider>
        <SoundProvider>
          <SocketProvider>
            <App />
          </SocketProvider>
        </SoundProvider>
      </UserProvider>
    </BrowserRouter>
  </StrictMode>,
);
