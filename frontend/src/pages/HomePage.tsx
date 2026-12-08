import { useUser } from '../contexts/UserContext';
import { GameCard } from '../components/GameCard';
import { useStats } from '../contexts/StatsContext';

export default function HomePage() {
  const { user } = useUser();
  const { stats } = useStats();

  return (
    <div className='mx-auto max-w-6xl px-4 py-12'>
      <div className='mb-12 text-center animate-in fade-in slide-in-from-bottom-4 duration-1000'>
        <h1 className='mb-4 text-5xl font-extrabold tracking-tight text-white md:text-6xl drop-shadow-lg'>
          Welcome to <span className='text-accent drop-shadow-[0_0_15px_rgba(244,63,94,0.6)]'>J</span><span className='text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.4)]'>ackpot</span>
        </h1>
        <h2 className='text-2xl font-medium text-slate-300'>
          {getGreeting()}, <span className='text-white'>{user?.username || 'Guest'}</span>
        </h2>
      </div>

      <div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'>
        <GameCard
          title='Roulette'
          description='Spin the wheel and win big with our classic European roulette!'
          image='/assets/roulette-wheel.svg'
          path='/roulette'
          wip={false}
          playersOnline={stats.roulette}
        />
        <GameCard
          title='Dragon Tower'
          description='Climb the tower, pick the right tiles, and multiply your winnings!'
          image='/assets/dragon-tower.svg'
          path='/dragontower'
          wip={false}
          playersOnline={stats.dragontower}
        />
        <GameCard
          title='Blackjack'
          description='Beat the dealer by getting as close to 21 as possible!'
          image='/assets/blackjack.svg'
          path='/blackjack'
          wip={false}
          playersOnline={stats.blackjack}
        />
        <GameCard
          title='Plinko'
          description='Drop the ball down the pegboard to win huge multipliers!'
          image='/assets/coin.svg'
          path='/plinko'
          wip={false}
          playersOnline={stats.plinko}
        />
        <GameCard
          title='Crash'
          description='Watch the multiplier rise and cash out before it crashes!'
          image='/assets/crash.svg'
          path='/crash'
          wip={false}
          playersOnline={stats.crash}
        />
        <GameCard
          title='Mines'
          description='Avoid the bombs and find the diamonds to multiply your bet!'
          image='/assets/diamond.svg'
          path='/mines'
          wip={false}
          playersOnline={stats.mines}
        />
      </div>

      <div className='mt-24 flex flex-col items-center justify-center gap-3 border-t border-slate-700/50 pt-10 text-center'>
        <div className='flex items-center justify-center'>
          <span className='rounded bg-accent/20 px-2.5 py-1 text-xs font-black uppercase tracking-widest text-accent'>
            Notice
          </span>
        </div>
        <p className='max-w-2xl text-sm leading-relaxed text-slate-500'>
          This is a simulated gaming interface intended for entertainment purposes only.
          <br className='hidden sm:block' />
          No actual money or real betting is ever involved. Created solely as a
          portfolio project to showcase comprehensive full-stack development skills.
        </p>
      </div>
    </div>
  );
}

function getGreeting() {
  const date = new Date();
  const hours = date.getHours();

  if (hours >= 0 && hours < 12) {
    return 'Good Morning';
  } else if (hours >= 12 && hours < 18) {
    return 'Good Afternoon';
  } else {
    return 'Good Evening';
  }
}
