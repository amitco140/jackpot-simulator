import { Injectable } from '@nestjs/common';
import { User } from '@prisma/client';
import { Server } from 'socket.io';
import { PrismaService } from 'src/prisma/prisma.service';
import { ProvablyFairService } from 'src/provably-fair/provably-fair.service';
import { binPayouts } from './utils/plinkoConstants';
import { PLINKO_OUCOMES } from './utils/plinkoOutcomes';

@Injectable()
export class PlinkoService {
  constructor(
    private prisma: PrismaService,
    private provablyFair: ProvablyFairService,
  ) {}

  public async handleStart(body: any, socket) {
    // return {
    //   success: false,
    //   message: 'Coming soon',
    // };

    if (typeof body !== 'object') {
      return {
        success: false,
        message: 'Invalid bet',
      };
    }

    if (!body.bet || typeof body.bet !== 'number' || body.bet < 0.1) {
      return {
        success: false,
        message: 'Invalid bet',
      };
    }

    const user: Omit<User, 'password'> = socket.user;

    if (user.balance < body.bet) {
      return {
        success: false,
        message: 'Insufficient balance',
      };
    }

    if (
      !body.rows ||
      typeof body.rows !== 'number' ||
      body.rows < 8 ||
      body.rows > 16
    ) {
      return {
        success: false,
        message: 'Invalid rows (8-16)',
      };
    }

    if (
      !body.risk ||
      typeof body.risk !== 'string' ||
      !['LOW', 'MEDIUM', 'HIGH'].includes(body.risk)
    ) {
      return {
        success: false,
        message: 'Invalid risk level',
      };
    }

    const rows = body.rows + 1;

    const seed = this.provablyFair.getUserSeed(socket.user.id);
    const path = this.provablyFair.generatePlinkoPath(
      seed.serverSeed,
      seed.clientSeed,
      seed.nonce,
      rows - 1,
    );
    this.provablyFair.incrementNonce(socket.user.id);

    const outcome = path.filter((p) => p === 'R').length;

    const multiplier = binPayouts[rows - 1][body.risk][outcome];

    console.log('multiplier', multiplier);

    // Decrement balance by bet amount first to ensure atomic transaction feel
    await this.prisma.user.update({
        where: { id: user.id },
        data: { balance: { decrement: body.bet } }
    });

    const payout = body.bet * multiplier;

    // Then increment by payout (if any)
    // Note: Ideally this should be a transaction, but for this simple logic:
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

    const outcomes = PLINKO_OUCOMES[rows - 1][outcome];
    
    // Deterministically pick the specific visual physics drop position X coordinate using a secondary hash offset
    const hashHexString = this.provablyFair.hashSeed(
      `${seed.serverSeed}:${seed.clientSeed}:${seed.nonce}:visualx`,
    );
    const randomIndex =
      parseInt(hashHexString.slice(0, 8), 16) % outcomes.length;
    const x = outcomes[randomIndex];

    return {
      success: true,
      x: x,
      multiplier,
      provablyFair: {
        hashedServerSeed: seed.hashedServerSeed,
        clientSeed: seed.clientSeed,
        nonce: seed.nonce,
      },
    };
  }
}

export default PlinkoService;
