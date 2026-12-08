import { Injectable } from '@nestjs/common';
import { User } from '@prisma/client';
import { Server } from 'socket.io';
import { PrismaService } from 'src/prisma/prisma.service';
import { ProvablyFairService } from 'src/provably-fair/provably-fair.service';

type GameState = 'BETTING' | 'GAME' | 'IDLE';

type Bet = {
  username: string; // Add username for display
  amount: number;
  cashedOut: boolean;
  cashedOutAt?: number;
  payout?: number; // Calculated payout
};

type Bets = {
  [id: number]: Bet;
};

@Injectable()
export class CrashService {
  private TICK_RATE: number = 50;

  public gameState: GameState = 'BETTING';
  private timer: number = 10 * 1000;
  public bets: Bets = {};
  
  // History of last 10 crash points
  private history: number[] = [];

  private server: Server;

  private crashPoint: number;
  private revealed: number;

  private gameSeeds: {
    activeServerSeed: string;
    activeHashedServerSeed: string;
    previousServerSeed: string | null;
    previousPublicSeed: string | null;
    currentPublicSeed: string;
  };

  constructor(
    private prisma: PrismaService,
    private provablyFair: ProvablyFairService,
  ) {
    this.prepareNewRound();
  }

  private prepareNewRound() {
    this.gameSeeds = this.provablyFair.getMultiplayerSeed('crash');
  }

  public initialize(server: Server) {
    this.server = server;
    this.startGameLoop();
  }

  private generateCrashMultiplier() {
    return this.provablyFair.calculateCrashMultiplier(
      this.gameSeeds.activeServerSeed,
      this.gameSeeds.currentPublicSeed,
    );
  }

  private lastTick: number = Date.now();

  private startGameLoop() {
    this.lastTick = Date.now();
    setInterval(() => {
      const now = Date.now();
      const delta = now - this.lastTick;
      this.lastTick = now;
      this.updateGameState(delta);
      this.emitGameState();
    }, this.TICK_RATE);
  }

  private updateGameState(delta: number) {
    if (this.gameState === 'BETTING') {
      this.timer -= delta;
      if (this.timer <= 0) {
        this.gameState = 'GAME';

        // Generate robust Public Seed locking the determinism securely against active player manipulation
        const betStrings = Object.values(this.bets)
          .sort((a, b) => b.amount - a.amount)
          .map((b) => `${b.username}:${b.amount}`)
          .join(',');
        const publicSeed = this.provablyFair.hashSeed(
          betStrings || this.gameSeeds.activeHashedServerSeed,
        );
        this.provablyFair.setMultiplayerPublicSeed('crash', publicSeed);
        this.gameSeeds = this.provablyFair.getMultiplayerSeed('crash'); // Sync local copy

        this.crashPoint = this.generateCrashMultiplier();
        // console.log('Crash point:', this.crashPoint);
        
        if (this.crashPoint <= 1) {
          this.handleCrash();
          this.timer = 5 * 1000;
          this.revealed = 1;
        } else {
          this.revealed = 1;
          this.timer = 0;
        }
      }
    } else if (this.gameState === 'GAME') {
      this.timer += delta;
      // Exponential growth formula: 1.01^(t * 10)
      const t = this.timer / 1000;
      this.revealed = Math.floor(Math.pow(1.01, t * 10) * 100) / 100;

      if (this.revealed >= this.crashPoint) {
        this.handleCrash();
        this.gameState = 'IDLE';
        this.timer = 5 * 1000;
        this.revealed = this.crashPoint; // Snap to crash point
      }
    } else if (this.gameState === 'IDLE') {
      this.timer -= delta;
      if (this.timer <= 0) {
        this.gameState = 'BETTING';
        this.timer = 10 * 1000;
        this.revealed = 0;
        this.crashPoint = 0;
        this.bets = {}; // Clear bets for new round
        this.prepareNewRound(); // Roll a new isolated provably fair pair cycle
      }
    }
  }

  private emitGameState() {
    // Convert bets map to array for frontend and sort by amount desc
    const players = Object.values(this.bets)
      .map(bet => ({
        username: bet.username,
        amount: bet.amount,
        cashedOutAt: bet.cashedOutAt,
        payout: bet.payout
      }))
      .sort((a, b) => b.amount - a.amount);

    if (this.server) {
      this.server.to('crash').emit('crash', {
        gameState: this.gameState,
        time: this.timer / 1000,
        history: this.history, // Send history
        players: players, // Send active players
        hashedServerSeed: this.gameSeeds.activeHashedServerSeed,
        ...(this.gameState === 'GAME' && {
          multiplier: this.revealed,
        }),
        ...(this.gameState === 'IDLE' && {
          multiplier: this.crashPoint,
          crashed: true,
          serverSeed: this.gameSeeds.previousServerSeed,
          publicSeed: this.gameSeeds.previousPublicSeed,
        }),
      });
    }
  }

  public async handleBet(body: any, socket: any) {
    if (this.gameState !== 'BETTING') {
      return { error: 'Cannot bet at this time' };
    }

    if (typeof body !== 'object') {
      return { error: 'Invalid bet body' };
    }

    const betAmount = body.bet;
    if (!betAmount || typeof betAmount !== 'number' || betAmount <= 0) {
      return { error: 'Invalid bet amount' };
    }

    const user = socket.user as User;
    if (!user) {
        return { error: 'User not authenticated' };
    }

    if (this.bets[user.id]) {
        return { error: 'You have already placed a bet' };
    }

    // Check balance and deduct immediately
    const dbUser = await this.prisma.user.findUnique({ where: { id: user.id } });
    if (!dbUser || dbUser.balance < betAmount) {
      return { error: 'Not enough balance' };
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { balance: { decrement: betAmount } },
    });

    this.bets[user.id] = { username: user.username, amount: betAmount, cashedOut: false };

    return { success: true };
  }

  private handleCrash() {
    this.gameState = 'IDLE';
    this.history.unshift(this.crashPoint);
    if (this.history.length > 10) {
      this.history.pop();
    }
    this.provablyFair.rotateMultiplayerSeed('crash', this.gameSeeds.currentPublicSeed);
  }

  public async handleCashout(socket: any) {
    if (this.gameState !== 'GAME') {
      return { error: 'Cannot cashout at this time' };
    }

    const user = socket.user as User;
    if (!user) return { error: 'User not authenticated' };

    const userBet = this.bets[user.id];

    if (!userBet) {
      return { error: 'No bet found' };
    }
    
    if (userBet.cashedOut) {
        return { error: 'Already cashed out' };
    }

    const currentMultiplier = this.revealed;
    const payout = userBet.amount * currentMultiplier;

    await this.prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        balance: {
          increment: payout,
        },
      },
    });

    userBet.cashedOut = true;
    userBet.cashedOutAt = this.revealed;
    userBet.payout = payout;
    return { success: true, payout };
  }

  public async handleCancelBet(socket: any) {
    if (this.gameState !== 'BETTING') {
      return { error: 'Cannot cancel bet after game started' };
    }

    const user = socket.user as User;
    if (!user) return { error: 'User not authenticated' };

    const userBet = this.bets[user.id];

    if (!userBet) {
      return { error: 'No bet found' };
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { balance: { increment: userBet.amount } },
    });

    delete this.bets[user.id];
    this.emitGameState(); // Update all clients immediately

    return { success: true };
  }
}

export default CrashService;
