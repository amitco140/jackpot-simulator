import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';
import { FaSignOutAlt, FaBalanceScale, FaVolumeUp, FaVolumeMute } from 'react-icons/fa';
import { useEffect, useState } from 'react';
import { MdOutlineLeaderboard } from 'react-icons/md';
import NumberFlow from '@number-flow/react';
import { RiAdminLine } from 'react-icons/ri';
import { useSound } from '../contexts/SoundContext';

export default function Navbar() {
  const currentPath = useLocation().pathname;
  const navigate = useNavigate();

  const { user } = useUser();
  const { isMuted, setIsMuted, playClick } = useSound();
  const balance = user?.balance || 0;

  const [lastBalance, setLastBalance] = useState<number>(balance);
  const [delta, setDelta] = useState<number | null>(0);

  const [first, setFirst] = useState(true);

  const [intervalId, setIntervalId] = useState<number | null>(null);

  useEffect(() => {
    if (lastBalance !== balance && first) {
      setFirst(false);
      setLastBalance(balance);
    } else if (lastBalance !== balance && !first) {
      intervalId && clearTimeout(intervalId);
      setDelta(balance - lastBalance);
      setLastBalance(balance);
      const interval = setTimeout(() => {
        setDelta(0);
      }, 2500);
      setIntervalId(interval);
    }
  }, [balance]);

  return (
    <nav className='sticky top-0 z-50 flex h-[4.5rem] w-full items-center gap-5 border-b border-slate-700/50 glass pl-5'>
      <Logo onClick={playClick} />
      <div className='flex h-full items-center justify-center gap-5 text-center'>
        <Link
          to={'/leaderboard'}
          onClick={playClick}
          className={`text-2xl leading-none hover:text-red-400 ${currentPath === '/leaderboard' ? 'text-red-400' : ''
            }`}
        >
          <MdOutlineLeaderboard className='md:hidden' />
          <span className='hidden md:inline'>Leaderboard</span>
        </Link>
        <Link
          to={'/fair-play'}
          onClick={playClick}
          className={`text-2xl leading-none hover:text-green-400 ${currentPath === '/fair-play' ? 'text-green-400' : ''
            }`}
        >
          <FaBalanceScale className='md:hidden' />
          <span className='hidden md:inline'>Fair Play</span>
        </Link>
        {user?.role === 'ADMIN' && (
          <Link
            to={'/admin'}
            onClick={playClick}
            className={`text-2xl leading-none hover:text-red-400 ${currentPath === '/admin' ? 'text-red-400' : ''
              }`}
          >
            <RiAdminLine className='md:hidden' />
            <span className='hidden md:inline'>Admin</span>
          </Link>
        )}
      </div>
      <div className='absolute left-1/2 -translate-x-1/2 transform'>
        <p className='text-center text-xl font-bold leading-none md:text-2xl'>
          Balance: <br className='md:hidden' />
          <span className='text-green-500'>$</span>
          {/* {Intl.NumberFormat(undefined, {}).format(balance)} */}
          <NumberFlow value={balance} />
          {delta !== null && delta !== 0 && (
            <span
              className={`text-xs ${delta > 0 ? 'text-green-500' : 'text-red-500'
                }`}
            >
              {' '}
              ({delta > 0 ? '+' : ''}
              {Intl.NumberFormat(undefined, {}).format(delta)})
            </span>
          )}
        </p>
      </div>
      <div className='absolute right-5 flex items-center gap-4'>
        <button 
          onClick={() => {
            const next = !isMuted;
            setIsMuted(next);
            if (!next) {
              // Workaround to trigger audio context on user gesture if it wasn't already
              setTimeout(() => playClick(), 50);
            }
          }}
          className='text-2xl text-slate-400 hover:text-white transition-colors'
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? <FaVolumeMute /> : <FaVolumeUp />}
        </button>
        <FaSignOutAlt
          className='cursor-pointer text-3xl hover:text-red-400 transition-colors'
          onClick={() => {
            localStorage.removeItem('token');
            navigate(0);
          }}
        />
      </div>
    </nav>
  );
}

function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <div className='flex h-full items-center justify-center text-center'>
      <Link to='/' onClick={onClick}>
        <h1 className='text-4xl font-bold leading-none md:first-letter:text-red-400'>
          <span className='text-red-400 md:hidden'>J</span>
          <span className='hidden md:inline'>Jackpot</span>
        </h1>
      </Link>
    </div>
  );
}
