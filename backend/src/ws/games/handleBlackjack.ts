import { Injectable } from '@nestjs/common';
import { User } from '@prisma/client';
import { Server } from 'socket.io';
import { PrismaService } from 'src/prisma/prisma.service';
import { ProvablyFairService } from 'src/provably-fair/provably-fair.service';

type Value =
  | 'A'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '10'
  | 'J'
  | 'Q'
  | 'K'
  | 'Hidden';
type Suit = 'Clubs' | 'Diamonds' | 'Hearts' | 'Spades';

type Card = {
  value: Value;
  suit: Suit;
};

const MAX_SPLIT = 4;

type Game = {
  originalBet: number;
  dealerHand: Card[];
  playerHands: {
    bet: number;
    hand: Card[];
    result: 'WIN' | 'LOSE' | 'PUSH' | 'BLACKJACK' | 'IN_PROGRESS';
  }[];
  deck: Card[];
  // insurance: boolean; // Implement insurance later
  // surrender: boolean; // Implement surrender later
};

@Injectable()
export class BlackjackService {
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

    if (this.games[socket.user.id]) {
      return {
        success: false,
        message: 'Game already in progress',
        players: this.activePlayersCount,
      };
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
    const deck = this.provablyFair.shuffleBlackjackDeck(
      seed.serverSeed,
      seed.clientSeed,
      seed.nonce,
    );
    this.provablyFair.incrementNonce(socket.user.id);

    const game: Game = {
      originalBet: body.bet,
      dealerHand: [],
      playerHands: [
        {
          bet: body.bet,
          hand: [],
          result: 'IN_PROGRESS',
        },
      ],
      deck: deck,
    };

    for (let i = 0; i < 2; i++) {
      game.playerHands[0].hand.push(this.dealCard(game));
      game.dealerHand.push(this.dealCard(game));
    }

    this.games[socket.user.id] = game;

    const total = this.evaluateHand(game.playerHands[0].hand);

    if (total === 21) {
      this.handleDealer(game);
      const data = this.deepCopy(game);
      this.handleEnd(socket);
      return {
        success: true,
        playerHand: data.playerHands.map((h) => h.hand),
        dealerHand: game.dealerHand,
        players: this.activePlayersCount,
        results: data.playerHands.map((h) => h.result),
      };
    }

    return {
      success: true,
      dealerHand: [game.dealerHand[0], { value: 'Hidden', suit: 'Hidden' }],
      playerHand: [game.playerHands[0].hand],
      players: this.activePlayersCount,
      provablyFair: {
        hashedServerSeed: seed.hashedServerSeed,
        clientSeed: seed.clientSeed,
        nonce: seed.nonce,
      },
    };
  }

  public handleAction(body: any, socket) {
    if (typeof body !== 'object') {
      return {
        success: false,
        message: 'Invalid action',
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

    if (
      !body.action ||
      typeof body.action !== 'string' ||
      !['hit', 'stand', 'double', 'split'].includes(body.action)
    ) {
      return {
        success: false,
        message: 'Invalid action',
        players: this.activePlayersCount,
      };
    }

    const game = this.games[socket.user.id];

    if (
      body.hand === undefined ||
      body.hand === null ||
      typeof body.hand !== 'number'
    ) {
      return {
        success: false,
        message: 'Invalid hand',
        players: this.activePlayersCount,
      };
    }

    if (body.hand >= game.playerHands.length) {
      return {
        success: false,
        message: 'Invalid hand',
        players: this.activePlayersCount,
      };
    }

    if (game.playerHands[body.hand].result !== 'IN_PROGRESS') {
      return {
        success: false,
        message: 'Hand already completed',
        players: this.activePlayersCount,
      };
    }

    if (body.action === 'hit') {
      // We need to check if the player is trying to hit on a hand that was splitted from 2 Aces.
      if (
        game.playerHands[body.hand].hand.length === 2 &&
        game.playerHands[body.hand].hand.every((card) => card.value === 'A')
      ) {
        return {
          success: false,
          message: 'Cannot hit on a split of 2 Aces',
          players: this.activePlayersCount,
        };
      }

      const card = this.dealCard(game);
      game.playerHands[body.hand].hand.push(card);

      const total = this.evaluateHand(game.playerHands[body.hand].hand);

      if (total > 21) {
        game.playerHands[body.hand].result = 'LOSE';

        if (game.playerHands.length === 1) {
          const data = this.deepCopy(game.playerHands);
          this.handleEnd(socket);
          return {
            success: true,
            playerHand: data.map((h) => h.hand),
            dealerHand: game.dealerHand,
            players: this.activePlayersCount,
            lost: true,
            results: data.map((h) => h.result),
          };
        } else if (body.hand === game.playerHands.length - 1) {
          const data = this.deepCopy(game);
          this.handleEnd(socket);
          return {
            success: true,
            playerHand: data.playerHands.map((h) => h.hand),
            dealerHand: game.dealerHand,
            players: this.activePlayersCount,
            results: data.playerHands.map((h) => h.result),
          };
        }
      }

      if (
        total == 21 &&
        (game.playerHands.length === 1 ||
          game.playerHands.length === body.hand + 1)
      ) {
        // Last hand or single hand
        this.handleDealer(game);
        const data = this.deepCopy(game);
        this.handleEnd(socket);
        return {
          success: true,
          playerHand: data.playerHands.map((h) => h.hand),
          dealerHand: game.dealerHand,
          players: this.activePlayersCount,
          results: data.playerHands.map((h) => h.result),
        };
      }

      return {
        success: true,
        playerHand: game.playerHands.map((h) => h.hand),
        players: this.activePlayersCount,
      };
    } else if (body.action === 'stand') {
      if (
        game.playerHands.length === 1 ||
        body.hand === game.playerHands.length - 1
      ) {
        this.handleDealer(game);
        const data = this.deepCopy(game);
        this.handleEnd(socket);
        return {
          success: true,
          playerHand: data.playerHands.map((h) => h.hand),
          dealerHand: game.dealerHand,
          players: this.activePlayersCount,
          results: data.playerHands.map((h) => h.result),
        };
      }

      return {
        success: true,
        players: this.activePlayersCount,
      };
    } else if (body.action === 'double') {
      if (game.playerHands[body.hand].hand.length !== 2) {
        return {
          success: false,
          message: 'Invalid action',
          players: this.activePlayersCount,
        };
      }

      if (game.playerHands.length > 1) {
        return {
          success: false,
          message: 'Invalid action',
          players: this.activePlayersCount,
        };
      }

      if (game.playerHands[body.hand].bet * 2 > socket.user.balance) {
        return {
          success: false,
          message: 'Insufficient balance',
          players: this.activePlayersCount,
        };
      }

      const card = this.dealCard(game);
      game.playerHands[body.hand].hand.push(card);

      game.playerHands[body.hand].bet *= 2;

      const total = this.evaluateHand(game.playerHands[body.hand].hand);

      if (total > 21) {
        game.playerHands[body.hand].result = 'LOSE';

        const data = this.deepCopy(game.playerHands);
        this.handleEnd(socket);
        return {
          success: true,
          playerHand: data.map((h) => h.hand),
          dealerHand: game.dealerHand,
          players: this.activePlayersCount,
          lost: true,
        };
      }

      this.handleDealer(game);

      const data = this.deepCopy(game.playerHands);

      this.handleEnd(socket);

      return {
        success: true,
        players: this.activePlayersCount,
        playerHand: data.map((h) => h.hand),
        dealerHand: game.dealerHand,
        results: data.map((h) => h.result),
      };
    } else if (body.action === 'split') {
      if (
        game.playerHands[body.hand].hand.length !== 2 ||
        game.playerHands.length >= MAX_SPLIT
      ) {
        return {
          success: false,
          message: 'Invalid action',
          players: this.activePlayersCount,
        };
      }

      if (
        this.getValue(game.playerHands[body.hand].hand[0].value) !==
        this.getValue(game.playerHands[body.hand].hand[1].value)
      ) {
        return {
          success: false,
          message: 'Invalid action',
          players: this.activePlayersCount,
        };
      }

      // If you splitted Aces, you shouldn't be able to split again
      // Check if the player has at least 2 hands with the first card being an Ace
      if (
        game.playerHands[body.hand].hand[0].value === 'A' &&
        game.playerHands[body.hand].hand[1].value === 'A'
      ) {
        return {
          success: false,
          message: 'Cannot split Aces',
          players: this.activePlayersCount,
        };
      }

      if (game.playerHands[body.hand].bet * 2 > socket.user.balance) {
        return {
          success: false,
          message: 'Insufficient balance',
          players: this.activePlayersCount,
        };
      }

      const card = this.dealCard(game);
      const splitCard = game.playerHands[body.hand].hand.pop();
      game.playerHands[body.hand].hand.push(card);

      game.playerHands.push({
        bet: game.playerHands[body.hand].bet,
        hand: [splitCard],
        result: 'IN_PROGRESS',
      });

      game.playerHands[game.playerHands.length - 1].hand.push(
        this.dealCard(game),
      );

      return {
        success: true,
        players: this.activePlayersCount,
        playerHand: game.playerHands.map((h) => h.hand),
      };
    }
  }

  // This function should be called when the player stands on all hands or doubles
  // It's the dealer's turn to play
  private handleDealer(game: Game) {
    let dealerTotal = this.evaluateHand(game.dealerHand);
    while (dealerTotal < 17) {
      game.dealerHand.push(this.dealCard(game));
      dealerTotal = this.evaluateHand(game.dealerHand);
    }

    const playerTotals = game.playerHands.map((h) => this.evaluateHand(h.hand));

    for (let i = 0; i < playerTotals.length; i++) {
      if (playerTotals[i] > 21) {
        game.playerHands[i].result = 'LOSE';
      } else if (dealerTotal > 21) {
        game.playerHands[i].result = 'WIN';
      } else if (playerTotals[i] > dealerTotal) {
        game.playerHands[i].result = 'WIN';
      } else if (playerTotals[i] < dealerTotal) {
        game.playerHands[i].result = 'LOSE';
      } else {
        game.playerHands[i].result = 'PUSH';
      }

      if (
        playerTotals[i] === 21 &&
        game.playerHands[i].hand.length === 2 &&
        dealerTotal !== 21 &&
        game.playerHands.length === 1
      ) {
        game.playerHands[i].result = 'BLACKJACK';
      }
    }
  }

  private async handleEnd(socket) {
    const game = this.games[socket.user.id];

    const delta = game.playerHands.reduce((acc, hand) => {
      if (hand.result === 'WIN') {
        return acc + hand.bet;
      } else if (hand.result === 'BLACKJACK') {
        return acc + hand.bet * 1.5;
      } else if (hand.result === 'PUSH') {
        return acc;
      }

      return acc - hand.bet;
    }, 0);

    console.log(`User ${socket.user.id} won ${delta}`);

    await this.prisma.user.update({
      where: {
        id: socket.user.id,
      },
      data: {
        balance: {
          increment: delta,
        },
      },
    });

    delete this.games[socket.user.id];
  }

  // If the player refreshes the page, we need to check if they have an active game
  public handleCheck(socket) {
    if (!this.games[socket.user.id]) {
      return {
        gameActive: false,
        players: this.activePlayersCount,
      };
    }

    return {
      gameActive: true,
      players: this.activePlayersCount,
      dealerHand: [
        this.games[socket.user.id].dealerHand[0],
        { value: 'Hidden', suit: 'Hidden' },
      ],
      playerHand: this.games[socket.user.id].playerHands.map((h) => h.hand),
    };
  }

  get activePlayersCount() {
    return Object.keys(this.games).length;
  }

  private dealCard(game: Game): Card {
    return game.deck.shift() as Card;
  }

  private evaluateHand(hand: Card[]): number {
    let total = 0;
    let aces = 0;

    for (const card of hand) {
      if (card.value === 'A') {
        aces++;
      } else {
        total += this.getValue(card.value);
      }
    }

    for (let i = 0; i < aces; i++) {
      if (total + 11 > 21) {
        total += 1;
      } else {
        total += 11;
      }
    }

    return total;
  }

  private getValue(hand: string): number {
    if (hand === 'A') {
      return 11;
    } else if (['J', 'Q', 'K'].includes(hand)) {
      return 10;
    } else {
      return parseInt(hand);
    }
  }

  private deepCopy<T>(obj: T): T {
    return JSON.parse(JSON.stringify(obj));
  }
}

export default BlackjackService;
