import { useEffect, useState } from 'react';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { useSocket } from '../../contexts/SocketContext';
import { useNavigate } from 'react-router-dom';

export function ProvablyFairModal({
  isOpen,
  onClose,
  extraParams,
}: {
  isOpen: boolean;
  onClose: () => void;
  extraParams?: Record<string, any>;
}) {
  const socket = useSocket();
  const navigate = useNavigate();

  const [stats, setStats] = useState<{
    isMultiplayer: boolean;
    hashedServerSeed: string;
    clientSeed?: string;
    nonce?: number;
    publicSeed?: string;
    previousServerSeed?: string | null;
    previousHashedServerSeed?: string | null;
    previousPublicSeed?: string | null;
  } | null>(null);

  const [newClientSeed, setNewClientSeed] = useState('');
  const [previousSeed, setPreviousSeed] = useState<{
    serverSeed: string;
    serverSeedHash: string;
    clientSeed: string;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      const path = window.location.pathname;
      const game = path.includes('crash') ? 'crash' : path.includes('roulette') ? 'roulette' : null;

      socket.emit('provablyfair-stats', { game }, (response: any) => {
        if (response) {
          setStats(response);
          if (response.clientSeed) setNewClientSeed(response.clientSeed);
        }
      });
    }
  }, [isOpen, socket]);

  if (!isOpen) return null;

  const handleRotate = () => {
    socket.emit('provablyfair-rotate', { clientSeed: newClientSeed }, (data: any) => {
      if (data?.error) {
        alert(data.error);
        return;
      }
      if (data) {
        setStats({
          isMultiplayer: false,
          hashedServerSeed: data.serverSeed,
          clientSeed: data.clientSeed,
          nonce: data.nonce,
        });
        setNewClientSeed(data.clientSeed);
        if (data.oldServerSeed) {
          setPreviousSeed({
            serverSeed: data.oldServerSeed,
            serverSeedHash: data.oldHashedServerSeed ?? '',
            clientSeed: data.oldClientSeed ?? '',
          });
        }
      }
    });
  };

  return (
    <div className='fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in'>
      <Card className='relative flex max-h-[90vh] w-full max-w-lg flex-col gap-5 overflow-y-auto border-slate-700/50 bg-slate-900 p-6 shadow-2xl custom-scrollbar'>
        <button
          onClick={onClose}
          className='absolute right-4 top-4 text-gray-400 hover:text-white transition-colors'
        >
          <svg
            xmlns='http://www.w3.org/2000/svg'
            width='24'
            height='24'
            viewBox='0 0 24 24'
            fill='none'
            stroke='currentColor'
            strokeWidth='2'
            strokeLinecap='round'
            strokeLinejoin='round'
          >
            <line x1='18' y1='6' x2='6' y2='18' />
            <line x1='6' y1='6' x2='18' y2='18' />
          </svg>
        </button>

        <div>
          <h2 className='text-2xl font-bold text-white'>Provably Fair Seeds</h2>
          <p className='text-sm text-gray-400'>
            Your active cryptographic modifiers generating your local game
            outcomes.
          </p>
        </div>

        {previousSeed && (
          <div className='rounded-lg border border-green-500/30 bg-green-500/10 p-4 animate-in slide-in-from-top-4 duration-500'>
            <h3 className='font-bold text-green-400 mb-2'>Seed Rotated & Revealed!</h3>
            <p className='text-xs text-gray-300 mb-2'>
              Your previous Server Seed has been decrypted. You can now use this to mathematically verify all your previous games under that seed pair!
            </p>
            <div className='break-all rounded bg-slate-950 p-2 text-xs text-gray-400 font-mono select-all mb-4'>
              {previousSeed.serverSeed}
            </div>
            <Button 
                variant='primary' 
                className='w-full text-xs py-1.5'
                onClick={() => {
                  const path = window.location.pathname;
                  const game = path.includes('blackjack') ? 'Blackjack' 
                             : path.includes('plinko') ? 'Plinko' 
                             : path.includes('dragontower') ? 'DragonTower' 
                             : path.includes('mines') ? 'Mines'
                             : 'Info';
                  
                  const params = new URLSearchParams({ game, ...previousSeed });
                  
                  if (extraParams) {
                    Object.entries(extraParams).forEach(([key, value]) => {
                      params.set(key, String(value));
                    });
                  }

                  navigate(`/fair-play?${params}`);
                  onClose();
                }}
            >
              Verify Past Games in Calculator
            </Button>
          </div>
        )}

        {stats ? (
          <div className='flex flex-col gap-4'>
            {stats.isMultiplayer && stats.previousServerSeed && (
              <div className='rounded-lg border border-primary/30 bg-primary/5 p-4 mb-2 animate-in slide-in-from-top-4'>
                <h3 className='font-bold text-primary mb-1 text-sm uppercase tracking-wider'>Previous Round Seed</h3>
                <p className='text-[10px] text-gray-400 mb-2 leading-tight'>
                   The server seed for the previous round has been revealed. Use the unhashed seed below to verify the last outcome.
                </p>
                <div className='flex flex-col gap-1.5'>
                  <div>
                    <span className='text-[9px] text-gray-500 uppercase font-bold'>Unhashed Server Seed:</span>
                    <div className='break-all rounded bg-slate-950 p-2 text-[10px] text-gray-300 font-mono border border-slate-800 select-all'>{stats.previousServerSeed}</div>
                  </div>
                  <div>
                    <span className='text-[9px] text-gray-500 uppercase font-bold'>Public Seed:</span>
                    <div className='break-all rounded bg-slate-950 p-2 text-[10px] text-gray-300 font-mono border border-slate-800 select-all'>{stats.previousPublicSeed}</div>
                  </div>
                </div>
                <Button 
                    variant='outline' 
                    className='mt-3 w-full text-[10px] py-1 h-7 border-primary/20 hover:bg-primary/10'
                    onClick={() => {
                        const gamePrefix = window.location.pathname.includes('crash') ? 'Crash' : 'Roulette';
                        const params = new URLSearchParams({
                          game: gamePrefix,
                          serverSeed: stats.previousServerSeed ?? '',
                          serverSeedHash: stats.previousHashedServerSeed ?? '',
                          clientSeed: stats.previousPublicSeed ?? '',
                        });
                        
                        if (extraParams) {
                          Object.entries(extraParams).forEach(([key, value]) => {
                            params.set(key, String(value));
                          });
                        }

                        navigate(`/fair-play?${params}`);
                        onClose();
                    }}
                >
                  Open in Visual Calculator
                </Button>
              </div>
            )}

            <div>
              <label className='mb-1 block text-sm font-bold text-gray-300'>
                {stats.isMultiplayer ? 'Upcoming Server Seed (Hashed)' : 'Active Server Seed (Hashed)'}
              </label>
              <div className='break-all rounded bg-slate-950 p-3 text-xs text-gray-400 font-mono border border-slate-800'>
                {stats.hashedServerSeed}
              </div>
            </div>

            {stats.isMultiplayer ? (
              <div>
                <label className='mb-1 block text-sm font-bold text-gray-300'>
                  Active Public Seed
                </label>
                <div className='break-all rounded bg-slate-950 p-3 text-xs text-gray-400 font-mono border border-slate-800'>
                  {stats.publicSeed || '(Waiting for round lock...)'}
                </div>
                <p className='text-[10px] text-gray-500 mt-1 italic'>
                    The Public Seed for multiplayer games is a hash of all active bets. It is finalized once the round starts to prevent manipulation.
                </p>
              </div>
            ) : (
              <div>
                <label className='mb-1 block text-sm font-bold text-gray-300'>
                  Client Seed
                </label>
                <Input
                  value={newClientSeed}
                  onChange={(e) => setNewClientSeed(e.target.value)}
                  className='font-mono text-sm border-slate-700 bg-slate-950'
                />
              </div>
            )}

            {!stats.isMultiplayer && (
              <div>
                <label className='mb-1 block text-sm font-bold text-gray-300'>
                  Nonce
                </label>
                <div className='rounded bg-slate-950 p-2 text-sm text-gray-400 font-mono inline-block border border-slate-800'>
                  {stats.nonce}
                </div>
                <p className='text-xs text-gray-500 mt-1'>
                  Number of bets made with the current seed pair.
                </p>
              </div>
            )}

            <hr className='border-slate-700/50 my-2' />

            <div className='flex gap-2 justify-end'>
              <Button variant='outline' onClick={onClose} className='h-9'>
                Close
              </Button>
              {!stats.isMultiplayer && (
                <Button variant='primary' onClick={handleRotate} className='h-9'>
                  Rotate Seed Pair
                </Button>
              )}
            </div>
            {!stats.isMultiplayer && (
              <p className='text-[10px] text-slate-400 mt-2 leading-relaxed'>
                To change your Client Seed, enter a new one above and click "Rotate Seed Pair". This will reveal the unhashed Server Seed from your last bets for verification.
              </p>
            )}
            {stats.isMultiplayer && (
               <p className='text-[10px] text-slate-400 mt-2 leading-relaxed'>
               Multiplayer games rotate seeds automatically at the end of every round. You can verify the previous round results immediately using the decrypted data shown above.
             </p>
            )}
          </div>
        ) : (
          <div className='flex h-40 items-center justify-center'>
            <span className='animate-pulse text-gray-500'>Loading stats...</span>
          </div>
        )}
      </Card>
    </div>
  );
}
