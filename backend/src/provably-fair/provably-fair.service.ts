import { Injectable } from '@nestjs/common';
import {
  generateServerSeed,
  hashServerSeed,
  getCrashMultiplier,
  getRouletteResult,
  getPlinkoPath,
  getDragonTowerBoard,
  getBlackjackDeck,
  getMinesBoard,
} from '../utils/provablyFair';
import * as CryptoJS from 'crypto-js';

@Injectable()
export class ProvablyFairService {
  private userSeeds = new Map<
    number,
    {
      serverSeed: string;
      hashedServerSeed: string;
      clientSeed: string;
      nonce: number;
    }
  >();

  private multiplayerSeeds = new Map<
    string, // 'crash' or 'roulette'
    {
      activeServerSeed: string;
      activeHashedServerSeed: string;
      previousServerSeed: string | null;
      previousHashedServerSeed: string | null;
      previousPublicSeed: string | null;
      currentPublicSeed: string;
    }
  >();

  /**
   * Generates a new cryptographically secure Server Seed
   */
  generateSeed(): string {
    return generateServerSeed();
  }

  /**
   * Hashes the server seed for public pre-game distribution
   */
  hashSeed(serverSeed: string): string {
    return hashServerSeed(serverSeed);
  }

  // --- Single-Player Seed Management --- //

  getUserSeed(userId: number) {
    if (!this.userSeeds.has(userId)) {
      const serverSeed = this.generateSeed();
      const initialClientSeed = CryptoJS.lib.WordArray.random(8).toString();
      this.userSeeds.set(userId, {
        serverSeed,
        hashedServerSeed: this.hashSeed(serverSeed),
        clientSeed: initialClientSeed,
        nonce: 1,
      });
    }
    return this.userSeeds.get(userId);
  }

  rotateUserSeed(userId: number, newClientSeed?: string) {
    const old = this.userSeeds.get(userId);
    const serverSeed = this.generateSeed();
    const hashedServerSeed = this.hashSeed(serverSeed);
    
    const newSeedTarget = newClientSeed || CryptoJS.lib.WordArray.random(8).toString();
    this.userSeeds.set(userId, {
      serverSeed,
      hashedServerSeed,
      clientSeed: newSeedTarget,
      nonce: 1,
    });

    return {
      oldServerSeed: old?.serverSeed ?? null,
      oldHashedServerSeed: old?.hashedServerSeed ?? null,
      oldClientSeed: old?.clientSeed ?? null,
      serverSeed: hashedServerSeed, // We only return the hashed version
      clientSeed: newSeedTarget,
      nonce: 1,
    };
  }

  incrementNonce(userId: number): number {
    const seed = this.getUserSeed(userId);
    const currentNonce = seed.nonce;
    seed.nonce += 1;
    this.userSeeds.set(userId, seed);
    return currentNonce;
  }

  // --- Multi-Player Seed Management --- //

  getMultiplayerSeed(game: string) {
    if (!this.multiplayerSeeds.has(game)) {
      const serverSeed = this.generateSeed();
      this.multiplayerSeeds.set(game, {
        activeServerSeed: serverSeed,
        activeHashedServerSeed: this.hashSeed(serverSeed),
        previousServerSeed: null,
        previousHashedServerSeed: null,
        previousPublicSeed: null,
        currentPublicSeed: '',
      });
    }
    return this.multiplayerSeeds.get(game);
  }

  /**
   * Rotates the a multiplayer game's seed at the end of a round.
   * @param game 'crash' or 'roulette'
   * @param publicSeed The final aggregated public seed used for that round
   */
  rotateMultiplayerSeed(game: string, publicSeed: string) {
    const current = this.getMultiplayerSeed(game);
    const newServerSeed = this.generateSeed();

    this.multiplayerSeeds.set(game, {
      activeServerSeed: newServerSeed,
      activeHashedServerSeed: this.hashSeed(newServerSeed),
      previousServerSeed: current.activeServerSeed,
      previousHashedServerSeed: current.activeHashedServerSeed,
      previousPublicSeed: publicSeed,
      currentPublicSeed: '',
    });

    return this.multiplayerSeeds.get(game);
  }

  setMultiplayerPublicSeed(game: string, publicSeed: string) {
    const current = this.getMultiplayerSeed(game);
    current.currentPublicSeed = publicSeed;
    this.multiplayerSeeds.set(game, current);
  }

  // --- Multi-Player deterministic verifications --- //

  calculateCrashMultiplier(serverSeed: string, publicSeed: string): number {
    return getCrashMultiplier(serverSeed, publicSeed);
  }

  calculateRouletteSpin(serverSeed: string, publicSeed: string): number {
    return getRouletteResult(serverSeed, publicSeed);
  }

  // --- Single-Player deterministic verifications --- //

  calculatePlinkoPath(
    serverSeed: string,
    clientSeed: string,
    nonce: number,
    rows: number,
  ) {
    return getPlinkoPath(serverSeed, clientSeed, nonce, rows);
  }

  generatePlinkoPath(
    serverSeed: string,
    clientSeed: string,
    nonce: number,
    rows: number,
  ) {
    return getPlinkoPath(serverSeed, clientSeed, nonce, rows);
  }

  generateDragonTowerBoard(
    serverSeed: string,
    clientSeed: string,
    nonce: number,
    difficulty: 'easy' | 'medium' | 'hard' | 'expert' | 'master',
  ) {
    return getDragonTowerBoard(serverSeed, clientSeed, nonce, difficulty);
  }

  shuffleBlackjackDeck(
    serverSeed: string,
    clientSeed: string,
    nonce: number,
  ) {
    return getBlackjackDeck(serverSeed, clientSeed, nonce);
  }

  generateMinesBoard(
    serverSeed: string,
    clientSeed: string,
    nonce: number,
    mineCount: number,
  ) {
    return getMinesBoard(serverSeed, clientSeed, nonce, mineCount);
  }
}
