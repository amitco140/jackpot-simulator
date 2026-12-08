import { OnModuleInit, UseGuards } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import RouletteService from './games/handleRoulette';
import { WsGuard } from './ws.guard';
import DragonTowerService from './games/handleDragonTower';
import BlackjackService from './games/handleBlackjack';
import PlinkoService from './games/handlePlinko';
import CrashService from './games/handleCrash';
import MinesService from './games/handleMines';
import { ProvablyFairService } from 'src/provably-fair/provably-fair.service';

@WebSocketGateway()
export class WsGateway implements OnModuleInit {
  @WebSocketServer()
  server: Server;

  constructor(
    public roulette: RouletteService,
    public dragonTower: DragonTowerService,
    public blackjack: BlackjackService,
    public plinko: PlinkoService,
    public crash: CrashService,
    public mines: MinesService,
    public provablyFair: ProvablyFairService,
  ) {}

  @SubscribeMessage('join-game')
  joinRoom(@MessageBody() roomName: string, @ConnectedSocket() socket) {
    if (typeof roomName === 'string') {
      socket.join(roomName);
    }
  }

  @SubscribeMessage('leave-game')
  leaveRoom(@MessageBody() roomName: string, @ConnectedSocket() socket) {
    if (typeof roomName === 'string') {
      socket.leave(roomName);
    }
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('roulette-bet')
  handleRoulette(@MessageBody() body: any, @ConnectedSocket() socket) {
    return this.roulette.handleBet(body, socket);
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('dragontower-start')
  handleMessage(@MessageBody() body: any, @ConnectedSocket() socket) {
    const result = this.dragonTower.handleStart(body, socket);
    socket.emit('dragontower-start', result);
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('dragontower-click')
  handleTurn(@MessageBody() body: any, @ConnectedSocket() socket) {
    const result = this.dragonTower.handleClick(body, socket);
    socket.emit('dragontower-click', result);
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('dragontower-cashout')
  handleCashout(@MessageBody() body: any, @ConnectedSocket() socket) {
    const result = this.dragonTower.handleCashout(socket);
    socket.emit('dragontower-cashout', result);
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('dragontower-check')
  handleCheck(@ConnectedSocket() socket) {
    const result = this.dragonTower.handleCheck(socket);
    socket.emit('dragontower-check', result);
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('blackjack-start')
  handleBlackjack(@MessageBody() body: any, @ConnectedSocket() socket) {
    const result = this.blackjack.handleStart(body, socket);
    socket.emit('blackjack-start', result);
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('blackjack-action')
  handleBlackjackAction(@MessageBody() body: any, @ConnectedSocket() socket) {
    const result = this.blackjack.handleAction(body, socket);
    socket.emit('blackjack-action', result);
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('blackjack-check')
  handleBlackjackCheck(@ConnectedSocket() socket) {
    const result = this.blackjack.handleCheck(socket);
    socket.emit('blackjack-check', result);
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('plinko-drop')
  async handlePlinko(@MessageBody() body: any, @ConnectedSocket() socket) {
    const result = await this.plinko.handleStart(body, socket);
    socket.emit('plinko-drop', result);
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('crash-bet')
  handleCrash(@MessageBody() body: any, @ConnectedSocket() socket) {
    return this.crash.handleBet(body, socket);
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('crash-cashout')
  handleCrashCashout(@ConnectedSocket() socket) {
    return this.crash.handleCashout(socket);
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('crash-cancel-bet')
  handleCrashCancelBet(@ConnectedSocket() socket) {
    return this.crash.handleCancelBet(socket);
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('mines-start')
  handleMinesStart(@MessageBody() body: any, @ConnectedSocket() socket) {
    const result = this.mines.handleStart(body, socket);
    socket.emit('mines-start', result);
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('mines-click')
  handleMinesClick(@MessageBody() body: any, @ConnectedSocket() socket) {
    const result = this.mines.handleClick(body, socket);
    socket.emit('mines-click', result);
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('mines-cashout')
  handleMinesCashout(@ConnectedSocket() socket) {
    const result = this.mines.handleCashout(socket);
    socket.emit('mines-cashout', result);
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('mines-check')
  handleMinesCheck(@ConnectedSocket() socket) {
    const result = this.mines.handleCheck(socket);
    socket.emit('mines-check', result);
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('provablyfair-stats')
  handleProvablyFairStats(@MessageBody() body: any, @ConnectedSocket() socket) {
    const game = body?.game;
    
    if (game === 'crash' || game === 'roulette') {
      const stats = this.provablyFair.getMultiplayerSeed(game);
      return {
        isMultiplayer: true,
        hashedServerSeed: stats.activeHashedServerSeed,
        publicSeed: stats.currentPublicSeed,
        previousServerSeed: stats.previousServerSeed,
        previousHashedServerSeed: stats.previousHashedServerSeed,
        previousPublicSeed: stats.previousPublicSeed,
      };
    }

    const seed = this.provablyFair.getUserSeed(socket.user.id);
    return {
      isMultiplayer: false,
      hashedServerSeed: seed.hashedServerSeed,
      clientSeed: seed.clientSeed,
      nonce: seed.nonce,
    };
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('provablyfair-rotate')
  handleProvablyFairRotate(@MessageBody() body: any, @ConnectedSocket() socket) {
    if (this.blackjack.games[socket.user.id] || this.dragonTower.games[socket.user.id] || this.mines.games[socket.user.id]) {
      return { error: 'Cannot rotate seeds during an active game.' };
    }
    // Rotates the seed pair, returning the old raw server seed for verification
    const result = this.provablyFair.rotateUserSeed(socket.user.id, body?.clientSeed);
    return result;
  }

  broadcastStats() {
    const rooms = ['roulette', 'dragontower', 'blackjack', 'plinko', 'crash', 'mines'];
    const stats: Record<string, number> = {};
    
    rooms.forEach(room => {
      stats[room] = this.server.sockets.adapter.rooms.get(room)?.size || 0;
    });

    this.server.emit('online-stats', stats);
  }

  onModuleInit() {
    // Initialize games that need Server global emission (Rooms)
    this.crash.initialize(this.server);
    this.roulette.initialize(this.server);

    // Broadcast stats every 5 seconds
    setInterval(() => {
      this.broadcastStats();
    }, 5000);
  }
}
