import { Injectable } from '@nestjs/common';
import { User } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { ProvablyFairService } from 'src/provably-fair/provably-fair.service';

type Game = {
  mineCount: number;
  board: (0 | 1)[]; // Hidden board: 0 = safe, 1 = mine
  revealed: boolean[]; // Which tiles are revealed
  bet: number;
  picks: number;
  provablyFair: {
    hashedServerSeed: string;
    clientSeed: string;
    nonce: number;
  };
};

@Injectable()
export class MinesService {
  public games: {
    [userId: number]: Game;
  } = {};

  constructor(
    private prisma: PrismaService,
    private provablyFair: ProvablyFairService,
  ) {}

  public handleStart(body: any, socket) {
    if (typeof body !== 'object' || !body.bet || typeof body.bet !== 'number' || body.bet < 0.1) {
      return { success: false, message: 'Invalid bet' };
    }

    if (!body.mineCount || typeof body.mineCount !== 'number' || body.mineCount < 1 || body.mineCount > 24) {
      return { success: false, message: 'Invalid mine count' };
    }

    if (this.games[socket.user.id]) {
      return { success: false, message: 'Finish the active Mines round first' };
    }

    const user: Omit<User, 'password'> = socket.user;

    if (user.balance < body.bet) {
      return { success: false, message: 'Insufficient balance' };
    }

    const seed = this.provablyFair.getUserSeed(socket.user.id);
    const board = this.provablyFair.generateMinesBoard(
      seed.serverSeed,
      seed.clientSeed,
      seed.nonce,
      body.mineCount,
    ) as (0 | 1)[];
    this.provablyFair.incrementNonce(socket.user.id);

    const game: Game = {
      mineCount: body.mineCount,
      board: board,
      revealed: new Array(25).fill(false),
      bet: body.bet,
      picks: 0,
      provablyFair: {
        hashedServerSeed: seed.hashedServerSeed,
        clientSeed: seed.clientSeed,
        nonce: seed.nonce,
      },
    };

    this.games[socket.user.id] = game;

    // Deduct bet immediately
    this.handleBetDeduction(socket, body.bet);

    return {
      success: true,
      provablyFair: game.provablyFair,
      mineCount: game.mineCount,
    };
  }

  public handleClick(body: any, socket) {
    const userId = socket.user.id;
    if (!this.games[userId]) {
      return { success: false, message: 'No active game' };
    }

    const game = this.games[userId];
    const index = body.index;

    if (typeof index !== 'number' || index < 0 || index > 24 || game.revealed[index]) {
      return { success: false, message: 'Invalid move' };
    }

    game.revealed[index] = true;

    if (game.board[index] === 1) {
      // Hit a mine
      const result = {
        success: true,
        lost: true,
        board: game.board,
      };
      delete this.games[userId];
      return result;
    }

    game.picks++;
    const multiplier = this.calculateMultiplier(game.mineCount, game.picks);

    // If all safe tiles are picked, auto-win
    if (game.picks === 25 - game.mineCount) {
        this.handlePayout(socket, game);
        const result = {
            success: true,
            lost: false,
            multiplier,
            board: game.board,
            finished: true
        };
        delete this.games[userId];
        return result;
    }

    return {
      success: true,
      lost: false,
      index,
      multiplier,
      picks: game.picks,
    };
  }

  public handleCashout(socket) {
    const userId = socket.user.id;
    if (!this.games[userId] || this.games[userId].picks === 0) {
      return { success: false, message: 'Cannot cashout' };
    }

    const game = this.games[userId];
    this.handlePayout(socket, game);

    const result = {
      success: true,
      board: game.board,
      payout: game.bet * this.calculateMultiplier(game.mineCount, game.picks),
    };

    delete this.games[userId];
    return result;
  }

  public handleCheck(socket) {
    const userId = socket.user.id;
    if (!this.games[userId]) {
      return { gameActive: false };
    }

    const game = this.games[userId];
    return {
      gameActive: true,
      bet: game.bet,
      mineCount: game.mineCount,
      picks: game.picks,
      revealed: game.revealed,
      multiplier: this.calculateMultiplier(game.mineCount, game.picks),
      provablyFair: game.provablyFair,
    };
  }

  private calculateMultiplier(mines: number, picks: number): number {
    if (picks === 0) return 1;
    
    let probability = 1;
    for (let i = 0; i < picks; i++) {
        probability *= (25 - mines - i) / (25 - i);
    }
    
    return parseFloat((0.99 / probability).toFixed(2));
  }

  private async handleBetDeduction(socket, bet: number) {
    await this.prisma.user.update({
      where: { id: socket.user.id },
      data: { balance: { decrement: bet } },
    });
  }

  private async handlePayout(socket, game: Game) {
    const multiplier = this.calculateMultiplier(game.mineCount, game.picks);
    const reward = game.bet * multiplier;

    await this.prisma.user.update({
      where: { id: socket.user.id },
      data: { balance: { increment: reward } },
    });
  }
}

export default MinesService;
