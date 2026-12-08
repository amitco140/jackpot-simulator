import { Injectable } from '@nestjs/common';
import { User } from '@prisma/client';
import { Server } from 'socket.io';
import { PrismaService } from 'src/prisma/prisma.service';
import { ProvablyFairService } from 'src/provably-fair/provably-fair.service';

type GameState = 'BETTING' | 'ROLLING' | 'WAITING';

type Bet = {
  [num: number]: number;
};

type Bets = {
  [id: number]: Bet;
};

type Player = {
  username: string;
  totalBet: number;
  winAmount: number;
  bets?: Bet;
};

@Injectable()
export class RouletteService {
  public gameState: GameState = 'BETTING';
  private timer: number = 15;
  private roll: number = this.randomInt(0, 36);
  public bets: Bets = {};
  private players: Record<number, Player> = {};
  private history: number[] = [];

  private server: Server;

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
    this.gameSeeds = this.provablyFair.getMultiplayerSeed('roulette');
  }

  public initialize(server: Server) {
    this.server = server;
    this.startGameLoop();
  }

  private randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1) + min);
  }

  private startGameLoop() {
    setInterval(() => {
      this.updateGameState();
      this.emitGameState();
    }, 1000);
  }

  private updateGameState() {
    if (this.gameState === 'BETTING') {
      this.timer -= 1;
      if (this.timer === 0) {
        this.gameState = 'ROLLING';

        const betStrings = Object.values(this.players)
          .sort((a, b) => b.totalBet - a.totalBet)
          .map((p) => `${p.username}:${p.totalBet}`)
          .join(',');
        const publicSeed = this.provablyFair.hashSeed(
          betStrings || this.gameSeeds.activeHashedServerSeed,
        );
        this.provablyFair.setMultiplayerPublicSeed('roulette', publicSeed);
        this.gameSeeds = this.provablyFair.getMultiplayerSeed('roulette');

        this.roll = this.provablyFair.calculateRouletteSpin(
          this.gameSeeds.activeServerSeed,
          this.gameSeeds.currentPublicSeed,
        );

        this.history.unshift(this.roll);
        if (this.history.length > 10) {
          this.history.pop();
        }
        this.timer = 6;
        this.handlePayouts(
          {
            ...this.bets,
          },
          this.roll,
        );
      }
    } else if (this.gameState === 'ROLLING') {
      this.timer -= 1;
      if (this.timer === 0) {
        this.gameState = 'WAITING';
        this.timer = 5;
        this.bets = {};
        // Keep players state for display during WAITING
      }
    } else if (this.gameState === 'WAITING') {
      this.timer -= 1;
      if (this.timer === 0) {
        this.gameState = 'BETTING';
        this.timer = 15;
        this.players = {}; // Reset players for new round
        this.provablyFair.rotateMultiplayerSeed('roulette', this.gameSeeds.currentPublicSeed);
        this.prepareNewRound();
      }
    }
  }

  private emitGameState() {
    if (this.server) {
      this.server.to('roulette').emit('roulette', {
        gameState: this.gameState,
        timer: this.timer,
        players: Object.values(this.players),
        history: this.history,
        hashedServerSeed: this.gameSeeds.activeHashedServerSeed,
        ...(this.gameState === 'ROLLING' && { roll: this.roll }),
        ...(this.gameState === 'WAITING' && {
          roll: this.roll,
          serverSeed: this.gameSeeds.previousServerSeed,
          publicSeed: this.gameSeeds.previousPublicSeed,
        }),
      });
    }
  }

  public handleBet(body: any, socket) {
    if (this.gameState !== 'BETTING') {
      return { error: 'Cannot bet at this time' };
    }

    if (typeof body !== 'object') {
      return { error: 'Invalid bet' };
    }

    const userBets: Bet = body.bets;
    if (!userBets || typeof userBets !== 'object') {
      return { error: 'Invalid bet' };
    }

    if (!Object.values(userBets).every((bet) => typeof bet === 'number')) {
      return { error: 'Invalid bet' };
    }

    if (Object.values(userBets).some((bet) => bet <= 0)) {
      return { error: 'Invalid bet amount' };
    }

    const user = socket.user as User;
    if (!user) {
      return { error: 'Not authenticated' };
    }

    const totalBet = Object.values(userBets).reduce((a, b) => a + b, 0);

    if (totalBet > user.balance) {
      return { error: 'Not enough balance' };
    }

    this.bets[user.id] = userBets;
    this.players[user.id] = {
      username: user.username,
      totalBet,
      winAmount: 0,
      bets: userBets,
    };

    return { success: true };
  }

  private async handlePayouts(lastBets: Bets, roll: number) {
    for (const [id, bets] of Object.entries(lastBets)) {
      const user = await this.prisma.user.findUnique({
        where: {
          id: Number(id),
        },
      });

      if (!user) {
        continue;
      }

      let change = 0;

      for (const [num, amount] of Object.entries(bets)) {
        if (num === roll.toString()) {
          change += amount * 35;
        } else if (num === 'Even' && roll % 2 === 0 && roll !== 0) {
          change += amount;
        } else if (num === 'Odd' && roll % 2 !== 0) {
          change += amount;
        } else if (
          num === 'Red' &&
          [
            1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36,
          ].includes(roll)
        ) {
          change += amount;
        } else if (
          num === 'Black' &&
          [
            2, 4, 6, 8, 10, 11, 13, 15, 17, 20, 22, 24, 26, 28, 29, 31, 33, 35,
          ].includes(roll)
        ) {
          change += amount;
        } else if (num === '1 to 18' && roll >= 1 && roll <= 18) {
          change += amount;
        } else if (num === '19 to 36' && roll >= 19 && roll <= 36) {
          change += amount;
        } else if (num === '1 to 12' && roll >= 1 && roll <= 12) {
          change += amount * 2;
        } else if (num === '13 to 24' && roll >= 13 && roll <= 24) {
          change += amount * 2;
        } else if (num === '25 to 36' && roll >= 25 && roll <= 36) {
          change += amount * 2;
        } else if (num === '1st' && roll % 3 === 0 && roll !== 0) {
          change += amount * 2;
        } else if (num === '2nd' && roll % 3 === 2) {
          change += amount * 2;
        } else if (num === '3rd' && roll % 3 === 1) {
          change += amount * 2;
        } else {
          change -= amount;
        }
      }

      // Update player winAmount for display
      if (this.players[user.id]) {
        this.players[user.id].winAmount = change;
      }

      await this.prisma.user.update({
        where: {
          id: user.id,
        },
        data: {
          balance: { increment: change },
        },
      });
    }
  }
}

export default RouletteService;
