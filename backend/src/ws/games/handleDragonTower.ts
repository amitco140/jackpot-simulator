import { Injectable } from '@nestjs/common';
import { User } from '@prisma/client';
import { Server } from 'socket.io';
import { PrismaService } from 'src/prisma/prisma.service';
import { ProvablyFairService } from 'src/provably-fair/provably-fair.service';

type Cell = 'Egg' | 'Skull' | 'SELECTED';

type Game = {
  difficulty: 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT' | 'MASTER';
  board: Cell[][];
  hiddenBoard: Cell[][];
  bet: number;
  provablyFair: {
    hashedServerSeed: string;
    clientSeed: string;
    nonce: number;
  };
};

@Injectable()
export class DragonTowerService {
  public games: {
    [userId: number]: Game;
  } = {};

  constructor(
    private prisma: PrismaService,
    private provablyFair: ProvablyFairService,
  ) {}

  public handleStart(body: any, socket) {
    if (typeof body !== 'object') {
      return {
        success: false,
        message: 'Invalid bet',
        players: this.activePlayersCount,
      };
    }

    if (
      !body.difficulty ||
      !['EASY', 'MEDIUM', 'HARD', 'EXPERT', 'MASTER'].includes(body.difficulty)
    ) {
      return {
        success: false,
        message: 'Invalid difficulty',
        players: this.activePlayersCount,
      };
    }

    if (this.games[socket.user.id]) {
      // Cashout the current game
      const game = this.games[socket.user.id];

      delete this.games[socket.user.id];

      this.handlePayout(socket, {
        ...game,
        board: [...game.board],
      });
    }

    if (!body.bet || typeof body.bet !== 'number' || body.bet < 0.1) {
      return {
        success: false,
        message: 'Invalid bet',
        players: this.activePlayersCount,
      };
    }

    const user: Omit<User, 'password'> = socket.user;

    if (user.balance < body.bet) {
      return {
        success: false,
        message: 'Insufficient balance',
        players: this.activePlayersCount,
      };
    }

    const seed = this.provablyFair.getUserSeed(socket.user.id);
    const numericBoard = this.provablyFair.generateDragonTowerBoard(
      seed.serverSeed,
      seed.clientSeed,
      seed.nonce,
      body.difficulty.toLowerCase() as any,
    );
    this.provablyFair.incrementNonce(socket.user.id);

    const hiddenBoard: Cell[][] = numericBoard.map((row) =>
      row.map((cell) => (cell === 1 ? 'Egg' : 'Skull')),
    );

    const game: Game = {
      difficulty: body.difficulty,
      board: [],
      bet: body.bet,
      hiddenBoard: [...hiddenBoard],
      provablyFair: {
        hashedServerSeed: seed.hashedServerSeed,
        clientSeed: seed.clientSeed,
        nonce: seed.nonce,
      },
    };

    this.games[socket.user.id] = game;

    return { 
      success: true, 
      players: this.activePlayersCount,
      provablyFair: game.provablyFair,
    };
  }

  public handleClick(body: any, socket) {
    if (typeof body !== 'object') {
      return {
        success: false,
        message: 'Invalid cell',
        players: this.activePlayersCount,
      };
    }

    if (body.x === undefined || body.x === null || typeof body.x !== 'number') {
      return {
        success: false,
        message: 'Invalid cell',
        players: this.activePlayersCount,
      };
    }

    if (!this.games[socket.user.id]) {
      return {
        success: false,
        message: 'No active game',
        players: this.activePlayersCount,
      };
    }

    const game = this.games[socket.user.id];

    game.board[game.board.length] = [...game.hiddenBoard[game.board.length]];

    const cell = game.board[game.board.length - 1][body.x];

    if (cell === 'Skull') {
      this.handleLose(socket, {
        ...game,
      });

      const board = [...game.hiddenBoard];

      delete this.games[socket.user.id];

      return {
        success: true,
        board: board,
        lost: true,
        players: this.activePlayersCount,
      };
    }

    if (game.board.length === 9) {
      this.handlePayout(socket, {
        ...game,
        board: [...game.board],
      });
      const board = [...game.hiddenBoard];

      delete this.games[socket.user.id];

      return {
        success: true,
        board,
        lost: false,
        players: this.activePlayersCount,
      };
    }

    game.board[game.board.length - 1][body.x] = 'SELECTED';

    return {
      success: true,
      cell,
      lost: false,
      x: body.x,
      y: 9 - game.board.length,
      players: this.activePlayersCount,
    };
  }

  public handleCashout(socket) {
    if (!this.games[socket.user.id]) {
      return {
        success: false,
        message: 'No active game',
        players: this.activePlayersCount,
      };
    }

    const game = {
      ...this.games[socket.user.id],
    };

    this.handlePayout(socket, game);

    delete this.games[socket.user.id];

    return {
      success: true,
      board: game.hiddenBoard,
      players: this.activePlayersCount,
    };
  }

  // If the player refreshes the page, we need to check if they have an active game
  public handleCheck(socket) {
    if (!this.games[socket.user.id]) {
      return {
        gameActive: false,
        players: this.activePlayersCount,
      };
    }

    let board: string[][] = Array.from(this.games[socket.user.id].board);

    board = board.map((row) => {
      return row.map((cell) => {
        if (cell === 'SELECTED') {
          return 'Egg';
        }

        return 'Empty';
      });
    });

    return {
      gameActive: true,
      players: this.activePlayersCount,
      bet: this.games[socket.user.id].bet,
      difficulty: this.games[socket.user.id].difficulty,
      board,
      provablyFair: this.games[socket.user.id].provablyFair,
    };
  }

  private async handlePayout(socket: any, game: Game) {
    const user: Omit<User, 'password'> = socket.user;

    const multiplier = {
      EASY: [1, 1.31, 1.74, 2.32, 3.1, 4.13, 5.51, 7.34, 9.79, 13.05],
      MEDIUM: [1, 1.47, 2.21, 3.31, 4.96, 7.44, 11.16, 16.74, 25.11, 37.67],
      HARD: [1, 1.96, 3.92, 7.84, 15.68, 31.36, 62.72, 125.44, 250.88, 501.76],
      EXPERT: [
        1, 2.94, 8.82, 26.46, 79.38, 238.14, 714.42, 2143.26, 6429.78, 19289.34,
      ],
      MASTER: [
        1, 3.92, 15.68, 62.72, 250.88, 1003.52, 4014.08, 16056.32, 64225.28,
        256901.12,
      ],
    }[game.difficulty][game.board.length];

    const reward = game.bet * (multiplier - 1);

    await this.prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        balance: {
          increment: reward,
        },
      },
    });
  }

  private async handleLose(socket, game) {
    const user: Omit<User, 'password'> = socket.user;

    await this.prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        balance: {
          decrement: game.bet,
        },
      },
    });
  }

  get activePlayersCount() {
    return Object.keys(this.games).length;
  }
}

export default DragonTowerService;
