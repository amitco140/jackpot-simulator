import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

interface SoundContextType {
  isMuted: boolean;
  setIsMuted: (muted: boolean) => void;
  playClick: () => void;
  playBet: () => void;
  playWin: () => void;
  playLoss: () => void;
  playDeal: () => void;
  playChip: () => void;
  playTick: () => void;
  playCrash: () => void;
  playSpin: (duration: number) => void;
}

const SoundContext = createContext<SoundContextType | null>(null);

export const SoundProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isMuted, setIsMuted] = useState(() => {
    const saved = localStorage.getItem('sfx_muted');
    return saved === 'true';
  });

  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    localStorage.setItem('sfx_muted', isMuted.toString());
  }, [isMuted]);

  const initAudio = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  };

  const playOsc = (
    freqs: number[],
    type: OscillatorType = 'sine',
    duration = 0.1,
    volume = 0.1,
    glide = false
  ) => {
    if (isMuted) return;
    initAudio();
    const ctx = audioCtxRef.current!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    
    if (glide && freqs.length > 1) {
      osc.frequency.setValueAtTime(freqs[0], now);
      osc.frequency.exponentialRampToValueAtTime(freqs[freqs.length - 1], now + duration);
    } else {
        freqs.forEach((f, i) => {
            osc.frequency.setValueAtTime(f, now + (duration / freqs.length) * i);
        });
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.start(now);
    osc.stop(now + duration);
  };

  const playClick = () => playOsc([800], 'sine', 0.05, 0.05);
  const playBet = () => playOsc([150, 100], 'sine', 0.1, 0.1, true);
  const playChip = () => playOsc([1200, 1000], 'triangle', 0.05, 0.03);
  const playDeal = () => playOsc([400, 600], 'sine', 0.1, 0.05, true);
  const playTick = () => playOsc([2000], 'sine', 0.01, 0.01);
  
  const playWin = () => {
    playOsc([523.25, 659.25, 783.99, 1046.50], 'triangle', 0.3, 0.08); // C5 Major arpeggio
  };
  
  const playLoss = () => {
    // Elegant but ominous low-frequency descent
    playOsc([220, 110, 55], 'triangle', 0.8, 0.04, true);
  };

  const playCrash = () => {
    // Ultra-short punchy burst
    playOsc([120, 40], 'sawtooth', 0.05, 0.06, true); // Instant impact
    playOsc([60, 20], 'triangle', 0.15, 0.04, true); // Quick low thud
  };

  const playSpin = (duration: number) => {
    if (isMuted) return;
    let elapsed = 0;
    let currentInterval = 40; // Initial fast speed
    
    const tick = () => {
      if (isMuted || elapsed >= duration) return;
      playTick();
      
      // Calculate next interval with exponential decay
      // As elapsed approaches duration, interval grows
      const progress = elapsed / duration;
      currentInterval = 40 + (progress * progress * 400); // Quadratic deceleration
      
      elapsed += currentInterval;
      setTimeout(tick, currentInterval);
    };
    
    tick();
  };

  return (
    <SoundContext.Provider value={{
      isMuted,
      setIsMuted,
      playClick,
      playBet,
      playWin,
      playLoss,
      playDeal,
      playChip,
      playTick,
      playCrash,
      playSpin
    }}>
      {children}
    </SoundContext.Provider>
  );
};

export const useSound = () => {
  const context = useContext(SoundContext);
  if (!context) throw new Error('useSound must be used within SoundProvider');
  return context;
};
