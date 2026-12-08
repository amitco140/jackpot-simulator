import { Module } from '@nestjs/common';
import { WsGateway } from './ws.gateway';
import { UsersModule } from 'src/users/users.module';
import { PrismaModule } from 'src/prisma/prisma.module';
import { ProvablyFairModule } from '../provably-fair/provably-fair.module';
import { WsGuard } from './ws.guard';
import RouletteService from './games/handleRoulette';
import DragonTowerService from './games/handleDragonTower';
import BlackjackService from './games/handleBlackjack';
import PlinkoService from './games/handlePlinko';
import CrashService from './games/handleCrash';
import MinesService from './games/handleMines';

@Module({
  providers: [
    WsGateway,
    WsGuard,
    RouletteService,
    DragonTowerService,
    BlackjackService,
    PlinkoService,
    CrashService,
    MinesService,
  ],
  exports: [WsGateway],
  imports: [UsersModule, PrismaModule, ProvablyFairModule],
})
export class WsModule {}
