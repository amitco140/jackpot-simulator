import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import RoulettePage from './pages/RoulettePage';
import { useUser } from './contexts/UserContext';
import LoginPage from './pages/LoginPage';
import LeaderboardPage from './pages/LeaderboardPage';
import BlackjackPage from './pages/BlackjackPage';
import DragonTowerPage from './pages/DragonTowerPage';
import PlinkoPage from './pages/PlinkoPage';
import ApprovalRequiredPage from './pages/ApprovalRequiredPage';
import { AdminPage } from './pages/AdminPage';
import CrashPage from './pages/CrashPage';
import MinesPage from './pages/MinesPage';
import FairPlayPage from './pages/FairPlayPage';
import { StatsProvider } from './contexts/StatsContext';

function App() {
  const { user } = useUser();

  return (
    <StatsProvider>
      <div className='min-h-screen w-screen bg-transparent pb-5 pt-0'>
        <Navbar />
        {/* <Sidebar /> */}
        <div className='pt-2'>
          {user ? (
            !user.approved ? (
              <Routes>
                <Route path='*' element={<ApprovalRequiredPage />} />
              </Routes>
            ) : (
              <Routes>
                <Route path='/' element={<HomePage />} />
                <Route path='/roulette' element={<RoulettePage />} />
                <Route path='/dragontower' element={<DragonTowerPage />} />
                <Route path='/blackjack' element={<BlackjackPage />} />
                <Route path='/leaderboard' element={<LeaderboardPage />} />
                <Route path='/plinko' element={<PlinkoPage />} />
                <Route path='/crash' element={<CrashPage />} />
                <Route path='/mines' element={<MinesPage />} />
                <Route path='/fair-play' element={<FairPlayPage />} />
                {user.role === 'ADMIN' && (
                  <Route path='/admin' element={<AdminPage />} />
                )}
              </Routes>
            )
          ) : (
            <Routes>
              <Route path='*' element={<LoginPage />} />
            </Routes>
          )}
        </div>
      </div>
    </StatsProvider>
  );
}

export default App;
