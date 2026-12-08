import { useState, useEffect } from 'react';
import { Card as UICard } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useSearchParams } from 'react-router-dom';
import {
  hashServerSeed,
  getCrashMultiplier,
  getRouletteResult,
  getPlinkoPath,
  getDragonTowerBoard,
  getBlackjackDeck,
  getMinesBoard,
} from '../utils/provablyFair';
import { Card as BlackjackCard } from '../components/blackjack/Card';
import { FaInfoCircle, FaRocket, FaGem, FaBuilding, FaBalanceScale } from 'react-icons/fa';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

type Tab = 'Info' | 'Crash' | 'Roulette' | 'Plinko' | 'DragonTower' | 'Blackjack' | 'Mines';

const BIN_PAYOUTS: any = {
  8: { LOW: [5.6, 2.1, 1.1, 1, 0.5, 1, 1.1, 2.1, 5.6], MEDIUM: [13, 3, 1.3, 0.7, 0.4, 0.7, 1.3, 3, 13], HIGH: [29, 4, 1.5, 0.3, 0.2, 0.3, 1.5, 4, 29] },
  9: { LOW: [5.6, 2, 1.6, 1, 0.7, 0.7, 1, 1.6, 2, 5.6], MEDIUM: [18, 4, 1.7, 0.9, 0.5, 0.5, 0.9, 1.7, 4, 18], HIGH: [43, 7, 2, 0.6, 0.2, 0.2, 0.6, 2, 7, 43] },
  10: { LOW: [8.9, 3, 1.4, 1.1, 1, 0.5, 1, 1.1, 1.4, 3, 8.9], MEDIUM: [22, 5, 2, 1.4, 0.6, 0.4, 0.6, 1.4, 2, 5, 22], HIGH: [76, 10, 3, 0.9, 0.3, 0.2, 0.3, 0.9, 3, 10, 76] },
  11: { LOW: [8.4, 3, 1.9, 1.3, 1, 0.7, 0.7, 1, 1.3, 1.9, 3, 8.4], MEDIUM: [24, 6, 3, 1.8, 0.7, 0.5, 0.5, 0.7, 1.8, 3, 6, 24], HIGH: [120, 14, 5.2, 1.4, 0.4, 0.2, 0.2, 0.4, 1.4, 5.2, 14, 120] },
  12: { LOW: [10, 3, 1.6, 1.4, 1.1, 1, 0.5, 1, 1.1, 1.4, 1.6, 3, 10], MEDIUM: [33, 11, 4, 2, 1.1, 0.6, 0.3, 0.6, 1.1, 2, 4, 11, 33], HIGH: [170, 24, 8.1, 2, 0.7, 0.2, 0.2, 0.2, 0.7, 2, 8.1, 24, 170] },
  13: { LOW: [8.1, 4, 3, 1.9, 1.2, 0.9, 0.7, 0.7, 0.9, 1.2, 1.9, 3, 4, 8.1], MEDIUM: [43, 13, 6, 3, 1.3, 0.7, 0.4, 0.4, 0.7, 1.3, 3, 6, 13, 43], HIGH: [260, 37, 11, 4, 1, 0.2, 0.2, 0.2, 0.2, 1, 4, 11, 37, 260] },
  14: { LOW: [7.1, 4, 1.9, 1.4, 1.3, 1.1, 1, 0.5, 1, 1.1, 1.3, 1.4, 1.9, 4, 7.1], MEDIUM: [58, 15, 7, 4, 1.9, 1, 0.5, 0.2, 0.5, 1, 1.9, 4, 7, 15, 58], HIGH: [420, 56, 18, 5, 1.9, 0.3, 0.2, 0.2, 0.2, 0.3, 1.9, 5, 18, 56, 420] },
  15: { LOW: [15, 8, 3, 2, 1.5, 1.1, 1, 0.7, 0.7, 1, 1.1, 1.5, 2, 3, 8, 15], MEDIUM: [88, 18, 11, 5, 3, 1.3, 0.5, 0.3, 0.3, 0.5, 1.3, 3, 5, 11, 18, 88], HIGH: [620, 83, 27, 8, 3, 0.5, 0.2, 0.2, 0.2, 0.2, 0.5, 3, 8, 27, 83, 620] },
  16: { LOW: [16, 9, 2, 1.4, 1.4, 1.2, 1.1, 1, 0.5, 1, 1.1, 1.2, 1.4, 1.4, 2, 9, 16], MEDIUM: [110, 41, 10, 5, 3, 1.5, 1, 0.5, 0.3, 0.5, 1, 1.5, 3, 5, 10, 41, 110], HIGH: [1000, 130, 26, 9, 4, 2, 0.2, 0.2, 0.2, 0.2, 0.2, 2, 4, 9, 26, 130, 1000] }
};

export default function FairPlayPage() {
  const [searchParams] = useSearchParams();

  const [activeTab, setActiveTab] = useState<Tab>(
    (searchParams.get('game') as Tab) || 'Info'
  );

  const [serverSeed, setServerSeed] = useState(searchParams.get('serverSeed') || '');
  const [expectedHash, setExpectedHash] = useState(searchParams.get('serverSeedHash') || '');
  const [clientSeed, setClientSeed] = useState(searchParams.get('clientSeed') || '');
  const [nonce, setNonce] = useState<number>(parseInt(searchParams.get('nonce') || '1'));
  const [plinkoRows, setPlinkoRows] = useState<number>(parseInt(searchParams.get('plinkoRows') || '16'));
  const [plinkoRisk, setPlinkoRisk] = useState<'LOW' | 'MEDIUM' | 'HIGH'>((searchParams.get('plinkoRisk') as any) || 'MEDIUM');
  const [dtDifficulty, setDtDifficulty] = useState<'easy' | 'medium' | 'hard' | 'expert' | 'master'>(
    (searchParams.get('dtDifficulty') as any) || 'easy'
  );
  const [mineCount, setMineCount] = useState<number>(parseInt(searchParams.get('mineCount') || '3'));

  useEffect(() => {
    if (searchParams.get('game') && activeTab === 'Info') {
      setActiveTab(searchParams.get('game') as Tab);
    }
  }, [searchParams]);

  const isMultiplayer = activeTab === 'Crash' || activeTab === 'Roulette';
  const hashedSeed = serverSeed ? hashServerSeed(serverSeed) : '';
  const commitment = expectedHash.trim().toLowerCase();
  const validCommitment = /^[a-f0-9]{64}$/.test(commitment);
  const hashMatches = validCommitment && hashedSeed === commitment;

  const renderInfo = () => (
    <div className='flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-5 duration-500 w-full min-w-0 max-w-4xl mx-auto py-2 sm:py-5'>
      <div className='bg-slate-800/60 p-4 sm:p-8 rounded-2xl border border-slate-700 shadow-xl'>
        <h2 className='text-xl sm:text-3xl font-extrabold text-white mb-4 flex items-center gap-3'>
          <FaInfoCircle className="text-primary" />
          How does it work?
        </h2>
        <p className='text-gray-300 leading-relaxed text-lg mb-6'>
          Our platform operates strictly on independent cryptographic math. By utilizing an <span className='text-primary font-bold'>HMAC_SHA256</span> system, we guarantee that the server absolutely cannot manipulate outcomes after your bet is placed.
        </p>
        <p className='text-gray-400 leading-relaxed'>
          Before any game starts, the server generates a <span className='text-white font-mono bg-slate-900 px-2 py-0.5 rounded'>Server Seed</span> and immediately hashes it. This <span className='text-white font-mono bg-slate-900 px-2 py-0.5 rounded'>Hashed Server Seed</span> is provided to you publicly. Because it's hashed, you can't see the result beforehand, but because we gave you the hash, the server is absolutely locked into that specific seed and cannot change it secretly mid-game.
        </p>
      </div>

      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        <div className='bg-slate-800/60 p-6 rounded-2xl border border-slate-700 shadow-xl'>
          <h3 className='text-xl font-bold text-white mb-4'>1. The Seed Pair</h3>
          <div className='space-y-4'>
            <div>
              <h4 className='text-primary font-bold text-xs uppercase tracking-widest mb-1'>Server Seed (Secret)</h4>
              <p className='text-sm text-gray-400'>A cryptographically secure string generated by the server. Its hash is shown to you <span className='text-white italic'>before</span> the round starts.</p>
            </div>
            <div>
              <h4 className='text-primary font-bold text-xs uppercase tracking-widest mb-1'>Client / Public Seed (Inputs)</h4>
              <p className='text-sm text-gray-400'>
                <strong className='text-gray-200'>Single-Player:</strong> A random string generated by your browser that you can change at any time. <br/>
                <strong className='text-gray-200'>Multi-Player:</strong> An aggregated hash of all bets placed in the round, finalized the moment the timer hits 0.
              </p>
            </div>
            <div>
              <h4 className='text-primary font-bold text-xs uppercase tracking-widest mb-1'>Nonce (Counter)</h4>
              <p className='text-sm text-gray-400'>Used in single-player games to ensure every bet produces a unique outcome even if you don't change your seeds.</p>
            </div>
          </div>
        </div>

        <div className='bg-slate-800/60 p-6 rounded-2xl border border-slate-700 shadow-xl'>
          <h3 className='text-xl font-bold text-white mb-4'>2. Verification Engine</h3>
          <p className='text-sm text-gray-400 mb-4 font-medium'>
            How we calculate the "Input Hash" from the seeds:
          </p>
          <div className='rounded-xl border border-slate-800 min-w-0 overflow-x-auto mb-6'>
            <SyntaxHighlighter
              language="javascript"
              style={vscDarkPlus}
              customStyle={{ margin: 0, padding: '1rem', background: '#020617' }}
            >
{`// Single Player (Individual)
const input = clientSeed + ':' + nonce;

// Multi Player (Communal)
const bets = sortedPlayers.map(p => \`\${p.user}:\${p.bet}\`).join(',');
const input = SHA256_Hash(bets); // Finalized at round lock`}
            </SyntaxHighlighter>
          </div>
          <p className='text-sm text-gray-400 mb-4 font-medium'>
            The final deterministic byte selection:
          </p>
          <div className='rounded-xl border border-slate-800 overflow-hidden'>
            <SyntaxHighlighter
              language="javascript"
              style={vscDarkPlus}
              customStyle={{ margin: 0, padding: '1rem', background: '#020617' }}
            >
{`const hmac = crypto.createHmac('sha256', serverSeed);
hmac.update(input);
const hex = hmac.digest('hex');

// Convert first 4 bytes to outcome float
const float = parseInt(hex.substring(0, 8), 16) / 4294967296;`}
            </SyntaxHighlighter>
          </div>
        </div>
      </div>
    </div>
  );

  const renderCalculatorForm = () => (
    <div className='flex flex-col gap-6 w-full animate-in fade-in duration-300'>
      <div>
        <label className='mb-2 block text-sm font-bold text-gray-300'>
          Revealed Server Seed
        </label>
        <Input
          value={serverSeed}
          onChange={(e) => setServerSeed(e.target.value)}
          placeholder='Paste the revealed server seed'
          className='font-mono text-sm bg-slate-950 border-slate-700 focus:border-primary'
        />
        <label className='mb-2 mt-3 block text-sm font-bold text-gray-300'>
          Original commitment (SHA-256)
          <Input
            value={expectedHash}
            onChange={(e) => setExpectedHash(e.target.value)}
            placeholder='Paste the hash shown before play'
            className='mt-2 font-mono text-sm bg-slate-950 border-slate-700'
          />
        </label>
        {hashedSeed && (
          <div className='mt-3 break-all rounded-lg bg-slate-950/80 p-3 text-xs text-gray-400 border border-slate-800'>
            <span className='font-bold block mb-1'>Computed SHA-256</span>
            {hashedSeed}
          </div>
        )}
        <p role='status' className={hashMatches ? 'mt-2 text-sm text-emerald-400' : 'mt-2 text-sm text-gray-300'}>
          {!commitment ? 'Enter the original commitment to check the seed.'
            : !validCommitment ? 'The original commitment must be a 64-character hexadecimal hash.'
            : !hashedSeed ? 'Enter the revealed server seed to check the commitment.'
            : hashMatches ? 'The revealed seed matches the original commitment.'
            : 'The revealed seed does not match the original commitment.'}
        </p>
      </div>

      <div>
        <div className='flex items-center justify-between mb-2'>
          <label className='block text-sm font-bold text-gray-300'>
            {isMultiplayer ? 'Public Seed (Multiplayer)' : 'Client Seed'}
          </label>
          {isMultiplayer && (
            <span className='px-2 py-0.5 rounded text-[10px] bg-primary/10 text-primary border border-primary/20 font-bold uppercase tracking-tighter'>
              Round Aggregate
            </span>
          )}
        </div>
        <Input
          value={clientSeed}
          onChange={(e) => setClientSeed(e.target.value)}
          placeholder={
            isMultiplayer
              ? 'Enter the Public Seed hash for this round'
              : 'Enter your custom client seed string'
          }
          className='font-mono text-sm bg-slate-950 border-slate-700 focus:border-primary'
        />
        {isMultiplayer && (
          <p className='mt-2 text-[11px] text-gray-500 leading-tight'>
            Collective seed: All player bets are sorted and hashed at the round lock. 
            <button 
              onClick={() => setActiveTab('Info')}
              className='text-primary hover:underline ml-1 font-bold'
            >
               Learn how to derive this →
            </button>
          </p>
        )}
      </div>

      {!isMultiplayer && (
        <div>
          <label className='mb-2 block text-sm font-bold text-gray-300'>
            Nonce
          </label>
          <Input
            type='number'
            value={nonce}
            onChange={(e) => setNonce(parseInt(e.target.value))}
            min={1}
            className='font-mono bg-slate-950 border-slate-700 focus:border-primary'
          />
        </div>
      )}

      {activeTab === 'Plinko' && (
        <div className='flex flex-col gap-5'>
          <div>
            <label className='mb-2 block text-sm font-bold text-gray-300'>
              Rows (8-16)
            </label>
            <select
              value={plinkoRows}
              onChange={(e) => setPlinkoRows(parseInt(e.target.value))}
              className='w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-mono text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary'
            >
              {[8, 9, 10, 11, 12, 13, 14, 15, 16].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div>
            <label className='mb-2 block text-sm font-bold text-gray-300'>
              Risk Level
            </label>
            <div className='grid grid-cols-3 gap-2'>
              {['LOW', 'MEDIUM', 'HIGH'].map((r) => (
                <Button
                  key={r}
                  variant={plinkoRisk === r ? 'primary' : 'outline'}
                  className='capitalize text-xs font-bold'
                  onClick={() => setPlinkoRisk(r as any)}
                >
                  {r.toLowerCase()}
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'DragonTower' && (
        <div>
          <label className='mb-2 block text-sm font-bold text-gray-300'>
            Difficulty
          </label>
          <div className='grid grid-cols-2 sm:grid-cols-3 gap-2'>
            {['easy', 'medium', 'hard', 'expert', 'master'].map((d) => (
              <Button
                key={d}
                variant={dtDifficulty === d ? 'primary' : 'outline'}
                className='capitalize text-xs font-bold'
                onClick={() => setDtDifficulty(d as any)}
              >
                {d}
              </Button>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'Mines' && (
        <div>
          <label className='mb-2 block text-sm font-bold text-gray-300'>
            Mine Count (1-24)
          </label>
          <Input
            type='number'
            value={mineCount}
            onChange={(e) => setMineCount(parseInt(e.target.value))}
            min={1}
            max={24}
            className='font-mono bg-slate-950 border-slate-700 focus:border-primary'
          />
        </div>
      )}
    </div>
  );

  const renderResult = () => {
    if (!serverSeed || !clientSeed) {
      return (
        <div className='flex h-full w-full items-center justify-center text-center text-slate-300 p-5 sm:p-12 text-sm sm:text-lg'>
          Input your unhashed seeds to mathematically rewind and reveal past outcomes.
        </div>
      );
    }

    try {
      if (activeTab === 'Crash') {
        const result = getCrashMultiplier(serverSeed, clientSeed);
        return (
          <div className='flex flex-col items-center justify-center w-full min-w-0 gap-4 p-1 sm:p-5 animate-in zoom-in duration-500'>
            <span className='text-gray-400 font-bold tracking-widest uppercase text-sm'>Calculated Crash Point</span>
            <div
              className={`text-5xl sm:text-7xl font-black ${result >= 2.0 ? 'text-green-400 drop-shadow-[0_0_40px_rgba(74,222,128,0.4)]' : 'text-red-500 drop-shadow-[0_0_40px_rgba(239,68,68,0.4)]'
                }`}
            >
              {result.toFixed(2)}x
            </div>
            <img src="/assets/crash.svg" alt="Crash" className="w-32 h-32 opacity-20 object-contain mt-8" />
            <div className='w-full max-w-2xl mt-8'>
              <h4 className='text-sm font-bold text-gray-300 mb-2 uppercase tracking-widest'>Multiplier Formula</h4>
              <div className='rounded-xl border border-slate-700 min-w-0 overflow-x-auto text-[10px] sm:text-xs'>
                <SyntaxHighlighter
                  language="javascript"
                  style={vscDarkPlus}
                  customStyle={{ margin: 0, padding: '1rem', background: '#020617' }}
                >
                  {`const h = parseInt(hash.slice(0, 13), 16);
const e = Math.pow(2, 52);
const result = Math.floor(100 * e - h) / (e - h);
return Math.max(1.00, result / 100);`}
                </SyntaxHighlighter>
              </div>
            </div>
          </div>
        );
      }
      if (activeTab === 'Roulette') {
        const result = getRouletteResult(serverSeed, clientSeed);
        const bgColor =
          result === 0
            ? 'bg-green-500 shadow-[0_0_40px_rgba(34,197,94,0.6)] text-white'
            : [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36].includes(result)
              ? 'bg-red-500 shadow-[0_0_40px_rgba(239,68,68,0.6)] text-white'
              : 'bg-black shadow-[0_0_40px_rgba(0,0,0,0.8)] border-8 border-slate-800 text-white';
        return (
          <div className='flex flex-col items-center justify-center w-full min-w-0 gap-4 p-1 sm:p-5 animate-in zoom-in duration-500'>
            <span className='text-gray-400 font-bold tracking-widest uppercase text-sm'>Winning Number</span>
            <div className={`flex items-center justify-center h-28 w-28 sm:h-40 sm:w-40 rounded-full text-5xl sm:text-7xl font-black ${bgColor}`}>
              {result}
            </div>
            <img src="/assets/roulette-wheel.svg" alt="Roulette" className="w-32 h-32 opacity-20 object-contain mt-4" />
            <div className='w-full max-w-2xl mt-8'>
              <h4 className='text-sm font-bold text-gray-300 mb-2 uppercase tracking-widest'>Modulo Determination</h4>
              <div className='rounded-xl border border-slate-700 min-w-0 overflow-x-auto text-[10px] sm:text-xs'>
                <SyntaxHighlighter
                  language="javascript"
                  style={vscDarkPlus}
                  customStyle={{ margin: 0, padding: '1rem', background: '#020617' }}
                >
                  {`const h = parseInt(hash.slice(0, 8), 16);
return h % 37; // Standard European 0-36`}
                </SyntaxHighlighter>
              </div>
            </div>
          </div>
        );
      }
      if (activeTab === 'Plinko') {
        const result = getPlinkoPath(serverSeed, clientSeed, nonce, plinkoRows);
        const rights = result.filter(d => d === 'R').length;
        const multiplier = BIN_PAYOUTS[plinkoRows][plinkoRisk][rights];

        return (
          <div className='flex flex-col items-center justify-center min-w-0 gap-4 p-1 sm:p-4 sm:gap-8 animate-in zoom-in duration-500 w-full'>
            <div className='flex flex-col items-center justify-center'>
              <span className='text-gray-400 font-bold tracking-widest uppercase text-xs mb-2'>Calculated Output Multiplier</span>
              <div className={`text-6xl font-black ${multiplier >= 2 ? 'text-green-400 drop-shadow-[0_0_20px_rgba(74,222,128,0.5)]' : 'text-slate-200'}`}>
                {multiplier}x
              </div>
            </div>
            <span className='text-gray-500 font-bold tracking-widest uppercase text-sm mt-4'>Ball Hash Matrix ({result.length} Drops)</span>
            <div className='flex flex-wrap justify-center gap-3 w-full max-w-2xl'>
              {result.map((d, i) => (
                <div
                  key={i}
                  className={`flex h-12 w-12 items-center justify-center rounded-full font-black text-xl shadow-xl transition-all ${d === 'R'
                    ? 'bg-green-500 text-white shadow-green-500/30 ring-4 ring-green-500/20'
                    : 'bg-red-500 text-white shadow-red-500/30 ring-4 ring-red-500/20'
                    }`}
                >
                  {d}
                </div>
              ))}
            </div>
            <div className='w-full max-w-2xl mt-8'>
              <h4 className='text-sm font-bold text-gray-300 mb-2 uppercase tracking-widest'>Path Generation</h4>
              <div className='rounded-xl border border-slate-700 min-w-0 overflow-x-auto text-[10px] sm:text-xs'>
                <SyntaxHighlighter
                  language="javascript"
                  style={vscDarkPlus}
                  customStyle={{ margin: 0, padding: '1rem', background: '#020617' }}
                >
                  {`// Generate L/R direction per row
for (let i = 0; i < rows; i++) {
  const byte = parseInt(hash.slice(i * 2, i * 2 + 2), 16);
  path.push(byte < 128 ? 'L' : 'R');
}`}
                </SyntaxHighlighter>
              </div>
            </div>
          </div>
        );
      }
      if (activeTab === 'DragonTower') {
        const result = getDragonTowerBoard(serverSeed, clientSeed, nonce, dtDifficulty);
        return (
          <div className='flex flex-col items-center justify-center min-w-0 gap-4 p-1 sm:p-4 sm:gap-8 animate-in zoom-in duration-500 w-full'>
            <span className='text-gray-400 font-bold tracking-widest uppercase text-sm'>
              Generated Tower Map ({dtDifficulty.toUpperCase()})
            </span>
            <div className='flex flex-col-reverse gap-3 w-full max-w-md mx-auto'>
              {result.map((row, i) => (
                <div key={i} className='flex justify-center gap-1.5 sm:gap-3 w-full'>
                  <span className='w-5 shrink-0 font-black text-right text-slate-400 sm:w-8 sm:text-lg self-center'>
                    L{i + 1}
                  </span>
                  {row.map((tile, j) => (
                    <div
                      key={j}
                      className={`flex flex-1 max-w-[4rem] min-w-0 aspect-square items-center justify-center rounded-lg p-1 sm:p-2 border transition-all ${tile === 1
                        ? 'border-green-500/40 bg-green-500/10 shadow-[0_0_20px_rgba(74,222,128,0.2)]'
                        : 'border-red-500/40 bg-red-500/10 shadow-[0_0_20px_rgba(239,68,68,0.2)]'
                        }`}
                    >
                      {tile === 1 ? (
                        <img src={`/assets/dragon/egg-${dtDifficulty}.svg`} alt="Egg" className='w-full h-full object-contain filter drop-shadow-[0_0_5px_rgba(74,222,128,0.5)]' />
                      ) : (
                        <img src={`/assets/dragon/skull-${dtDifficulty}.svg`} alt="Skull" className='w-full h-full object-contain filter drop-shadow-[0_0_5px_rgba(239,68,68,0.5)] opacity-90' />
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <div className='w-full max-w-2xl mt-8'>
              <h4 className='text-sm font-bold text-gray-300 mb-2 uppercase tracking-widest'>Board Randomization</h4>
              <div className='rounded-xl border border-slate-700 min-w-0 overflow-x-auto text-[10px] sm:text-xs'>
                <SyntaxHighlighter
                  language="javascript"
                  style={vscDarkPlus}
                  customStyle={{ margin: 0, padding: '1rem', background: '#020617' }}
                >
                  {`// Stretch hash entropy using SHA256 looping
while (rowSkulls.length < skullsPerRow) {
  const byte = parseInt(stream.slice(hashIndex * 2, hashIndex * 2 + 2), 16);
  const pos = byte % tilesPerRow;
  if (!rowSkulls.includes(pos)) rowSkulls.push(pos);
}`}
                </SyntaxHighlighter>
              </div>
            </div>
          </div>
        );
      }
      if (activeTab === 'Blackjack') {
        const result = getBlackjackDeck(serverSeed, clientSeed, nonce);
        return (
          <div className='flex flex-col items-center justify-start min-w-0 gap-4 p-1 sm:p-4 sm:gap-8 animate-in zoom-in duration-500 w-full h-full'>
            <span className='text-gray-400 font-bold tracking-widest uppercase text-sm'>
              Deterministically Shuffled Deck (52 Cards)
            </span>

            <div className='flex w-full flex-wrap justify-center gap-1 sm:gap-2 max-h-[400px] overflow-y-auto custom-scrollbar p-4 pt-10 bg-slate-900/30 rounded-2xl border border-slate-700/50 shadow-[inset_0_0_50px_rgba(0,0,0,0.5)]'>
              {result.map((card, i) => (
                <div key={i} className='transform scale-[0.6] sm:scale-75 m-[-20px] sm:m-[-10px] transition-transform hover:z-50 hover:scale-100 hover:rotate-2 relative group'>
                  <div className='absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none font-bold'>
                    Card #{i + 1}
                  </div>
                  <BlackjackCard value={card.value as any} suit={card.suit as any} />
                </div>
              ))}
            </div>

            <div className='w-full max-w-2xl mt-4'>
              <h4 className='text-sm font-bold text-gray-300 mb-2 flex items-center gap-2 uppercase tracking-widest'>
                <span className="text-primary">♠</span> Shuffle Algorithm (Fisher-Yates)
              </h4>
              <div className='rounded-xl border border-slate-700 min-w-0 overflow-x-auto text-[10px] sm:text-xs'>
                <SyntaxHighlighter
                  language="javascript"
                  style={vscDarkPlus}
                  customStyle={{ margin: 0, padding: '1rem', background: '#020617' }}
                >
                  {`// Cryptographically stretched Fisher-Yates
for (let i = deck.length - 1; i > 0; i--) {
  const chunk = stream.slice((51 - i) * 8, (51 - i) * 8 + 8);
  const randomInt = parseInt(chunk, 16);
  const j = randomInt % (i + 1);
  
  // Swap
  [deck[i], deck[j]] = [deck[j], deck[i]];
}`}
                </SyntaxHighlighter>
              </div>
            </div>
          </div>
        );
      }
      if (activeTab === 'Mines') {
        const board = getMinesBoard(serverSeed, clientSeed, nonce, mineCount);
        return (
          <div className='flex flex-col items-center justify-center min-w-0 gap-4 p-1 sm:p-4 sm:gap-8 animate-in zoom-in duration-500 w-full'>
            <span className='text-gray-400 font-bold tracking-widest uppercase text-sm'>
              Generated Mines Board ({mineCount} Mines)
            </span>
            <div className='grid grid-cols-5 gap-1.5 sm:gap-3 w-full max-w-md mx-auto'>
              {board.map((tile, i) => (
                <div
                  key={i}
                  className={`flex min-w-0 aspect-square items-center justify-center rounded-lg p-1 sm:p-2 border transition-all ${tile === 1
                    ? 'border-red-500/40 bg-red-500/10 shadow-[0_0_20px_rgba(239,68,68,0.2)]'
                    : 'border-green-500/40 bg-green-500/10 shadow-[0_0_20px_rgba(34,197,94,0.2)]'
                    }`}
                >
                  <img 
                    src={tile === 1 ? '/assets/bomb.svg' : '/assets/diamond.svg'} 
                    alt={tile === 1 ? 'Bomb' : 'Diamond'} 
                    className='w-full h-full object-contain' 
                  />
                </div>
              ))}
            </div>
            <div className='w-full max-w-2xl mt-8'>
              <h4 className='text-sm font-bold text-gray-300 mb-2 uppercase tracking-widest'>Encryption & Shuffling</h4>
              <div className='rounded-xl border border-slate-700 min-w-0 overflow-x-auto text-[10px] sm:text-xs'>
                <SyntaxHighlighter
                  language="javascript"
                  style={vscDarkPlus}
                  customStyle={{ margin: 0, padding: '1rem', background: '#020617' }}
                >
                  {`// Fisher-Yates shuffle with stretched HMAC entropy
for (let i = 24; i > 0; i--) {
  const chunk = stream.slice((24 - i) * 8, (24 - i) * 8 + 8);
  const randomInt = parseInt(chunk, 16);
  const j = randomInt % (i + 1);
  [board[i], board[j]] = [board[j], board[i]];
}`}
                </SyntaxHighlighter>
              </div>
            </div>
          </div>
        );
      }
    } catch (e) {
      return (
        <div className='flex flex-col h-full w-full items-center justify-center text-red-400 p-4 sm:p-12 gap-3 text-center'>
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mb-2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
          <span className='text-xl font-bold'>Error executing math engine</span>
          <span className='text-slate-400 text-sm'>Please check your seed and nonce inputs</span>
        </div>
      );
    }
  };

  const tabs: Tab[] = ['Info', 'Crash', 'Roulette', 'Plinko', 'DragonTower', 'Blackjack', 'Mines'];
  const activeGameLabel = activeTab === 'DragonTower' ? 'Dragon Tower' : activeTab;

  return (
    <div className='min-h-screen bg-slate-950 px-3 py-4 sm:px-6 sm:py-6 xl:px-8'>
      <div className='mx-auto flex max-w-[1600px] flex-col items-stretch gap-4 xl:flex-row xl:items-start xl:gap-6'>

        {/* Sidebar Navigation */}
        <UICard className='flex min-w-0 shrink-0 flex-col gap-3 border-slate-700/50 bg-slate-900 p-3 shadow-2xl sm:p-5 xl:w-56'>
          <h1 className='flex items-center gap-2 px-1 text-xl font-black text-white sm:text-2xl'>
            <FaBalanceScale className="text-2xl text-primary sm:text-3xl" />
            Fair Play
          </h1>
          <nav aria-label='Fair Play calculators' className='grid grid-cols-2 gap-1.5 sm:grid-cols-4 xl:grid-cols-1'>
            {tabs.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type='button'
                  aria-pressed={isActive}
                  onClick={() => setActiveTab(tab)}
                  className={`flex min-h-11 min-w-0 items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-sm font-semibold transition-colors xl:px-3 ${isActive
                      ? 'border-primary/40 bg-primary/10 text-primary'
                      : 'border-transparent text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                >
                  <span className={`shrink-0 text-base ${isActive ? 'drop-shadow-[0_0_10px_rgba(16,185,129,0.5)]' : ''}`}>
                    {tab === 'Info' && <FaInfoCircle />}
                    {tab === 'Crash' && <FaRocket />}
                    {tab === 'Roulette' && <span className="font-serif font-black italic">R</span>}
                    {tab === 'Plinko' && <FaBuilding />}
                    {tab === 'DragonTower' && <FaGem />}
                    {tab === 'Blackjack' && <span className="text-2xl leading-none -mt-1">♠</span>}
                    {tab === 'Mines' && <FaGem className="text-emerald-400" />}
                  </span>
                  {tab === 'Info' ? 'Overview' : tab === 'DragonTower' ? 'Dragon Tower' : tab}
                </button>
              );
            })}
          </nav>
        </UICard>

        <div className={activeTab === 'Info'
          ? 'min-w-0 flex-1'
          : 'grid min-w-0 flex-1 gap-4 lg:grid-cols-[minmax(280px,0.75fr)_minmax(0,1fr)] lg:items-start xl:gap-6'}
        >
            {activeTab !== 'Info' && (
              <UICard className='min-w-0 border border-slate-700/50 bg-slate-900 p-4 shadow-2xl sm:p-6'>
                <h2 className='mb-4 text-xl font-bold text-white'>{activeGameLabel} parameters</h2>
                {renderCalculatorForm()}
              </UICard>
            )}

            <UICard className='min-w-0 border border-slate-700/50 bg-slate-900 p-3 shadow-2xl sm:p-5 xl:p-6'>
              {activeTab === 'Info' ? renderInfo() : renderResult()}
            </UICard>
        </div>
      </div>
    </div>
  );
}
