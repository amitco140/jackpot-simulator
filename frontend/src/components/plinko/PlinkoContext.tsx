import React, { createContext, useContext, useState, useEffect } from 'react';
import { useUser } from '../../contexts/UserContext';
import PlinkoEngine from './PlinkoEngine';
import { BetAmountOfExistingBalls, RiskLevel, RowCount } from './types';

type Simulation = {
  [ballId: string]: {
    x: number;
    index: number | null;
  };
};

// Define the shape of the context
interface GameContextType {
  balance: number;
  winRecords: any[];
  setWinRecords: React.Dispatch<React.SetStateAction<any[]>>;
  betAmount: number;
  setBetAmount: React.Dispatch<React.SetStateAction<number>>;
  rowCount: RowCount;
  setRowCount: React.Dispatch<React.SetStateAction<RowCount>>;
  riskLevel: RiskLevel;
  setRiskLevel: React.Dispatch<React.SetStateAction<RiskLevel>>;
  totalProfitHistory: number[];
  setTotalProfitHistory: React.Dispatch<React.SetStateAction<number[]>>;
  plinkoEngine: PlinkoEngine | null;
  setPlinkoEngine: React.Dispatch<React.SetStateAction<PlinkoEngine | null>>;
  betAmountOfExistingBalls: BetAmountOfExistingBalls;
  setBetAmountOfExistingBalls: React.Dispatch<
    React.SetStateAction<BetAmountOfExistingBalls>
  >;
  simulation: Simulation;
  setSimulation: React.Dispatch<React.SetStateAction<Simulation>>;
  provablyFair: any;
  setProvablyFair: React.Dispatch<any>;
}

// Define GameContext
const GameContext = createContext<GameContextType | null>(null);

export const useGameContext = () => useContext(GameContext);

interface GameProviderProps {
  children: React.ReactNode;
}

export const GameProvider: React.FC<GameProviderProps> = ({ children }) => {
  const { user } = useUser();
  const balance = user?.balance || 0;
  const [winRecords, setWinRecords] = useState<any[]>([]);
  const [betAmount, setBetAmount] = useState(10); // Default bet
  const [rowCount, setRowCount] = useState<RowCount>(8); // Default row count
  const [riskLevel, setRiskLevel] = useState<RiskLevel>(RiskLevel.MEDIUM); // Default risk
  const [totalProfitHistory, setTotalProfitHistory] = useState([0]);
  const [plinkoEngine, setPlinkoEngine] = useState<PlinkoEngine | null>(null);
  const [betAmountOfExistingBalls, setBetAmountOfExistingBalls] =
    useState<BetAmountOfExistingBalls>({});
  const [simulation, setSimulation] = useState<Simulation>({});
  const [provablyFair, setProvablyFair] = useState<any>(null);

  useEffect(() => {
    plinkoEngine?.updateRowCount(rowCount);
  }, [rowCount]);

  return (
    <GameContext.Provider
      value={{
        balance,
        winRecords,
        setWinRecords,
        betAmount,
        setBetAmount,
        rowCount,
        setRowCount,
        riskLevel,
        setRiskLevel,
        totalProfitHistory,
        setTotalProfitHistory,
        plinkoEngine,
        setPlinkoEngine,
        betAmountOfExistingBalls,
        setBetAmountOfExistingBalls,
        simulation,
        setSimulation,
        provablyFair,
        setProvablyFair,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};
