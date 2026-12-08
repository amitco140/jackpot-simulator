import * as CryptoJS from 'crypto-js';

// Base crypto wrappers
export function generateServerSeed(): string {
  // 32 random bytes (64 hex characters)
  return CryptoJS.lib.WordArray.random(32).toString(CryptoJS.enc.Hex);
}

export function hashServerSeed(serverSeed: string): string {
  return CryptoJS.SHA256(serverSeed).toString(CryptoJS.enc.Hex);
}

export function generateHMAC(serverSeed: string, clientSeed: string, nonce?: number): string {
  const payload = nonce !== undefined ? `${clientSeed}-${nonce}` : clientSeed;
  return CryptoJS.HmacSHA256(payload, serverSeed).toString(CryptoJS.enc.Hex);
}

/* 
  1. CRASH
*/
export function getCrashMultiplier(serverSeed: string, publicSeed: string): number {
  const hash = generateHMAC(serverSeed, publicSeed);
  
  // 1 in 33 chance to crash at 1.00 (3.03% house edge)
  const hDiv = parseInt(hash.slice(0, 8), 16);
  if (hDiv % 33 === 0) return 1.00;
  
  const h = parseInt(hash.slice(0, 13), 16);
  const e = Math.pow(2, 52);
  const result = Math.floor(100 * e - h) / (e - h);
  return Math.max(1.00, result / 100);
}

/* 
  2. ROULETTE
*/
export function getRouletteResult(serverSeed: string, publicSeed: string): number {
  const hash = generateHMAC(serverSeed, publicSeed);
  const h = parseInt(hash.slice(0, 8), 16);
  return h % 37; // Standard European Roulette (0-36)
}

/* 
  3. PLINKO
*/
export function getPlinkoPath(serverSeed: string, clientSeed: string, nonce: number, rows: number): ('L' | 'R')[] {
  const hash = generateHMAC(serverSeed, clientSeed, nonce);
  const path: ('L' | 'R')[] = [];
  for (let i = 0; i < rows; i++) {
    const byte = parseInt(hash.slice(i * 2, i * 2 + 2), 16);
    // 0-127 = L, 128-255 = R
    path.push(byte < 128 ? 'L' : 'R');
  }
  return path;
}

/* 
  4. DRAGON TOWER
*/
export function getDragonTowerBoard(
  serverSeed: string,
  clientSeed: string,
  nonce: number,
  difficulty: 'easy' | 'medium' | 'hard' | 'expert' | 'master'
): number[][] {
  const hash = generateHMAC(serverSeed, clientSeed, nonce);
  const board: number[][] = [];
  
  const rows = 9;
  let tilesPerRow = 4;
  let skullsPerRow = 1;

  if (difficulty === 'easy') { tilesPerRow = 4; skullsPerRow = 1; }
  else if (difficulty === 'medium') { tilesPerRow = 3; skullsPerRow = 1; }
  else if (difficulty === 'hard') { tilesPerRow = 2; skullsPerRow = 1; }
  else if (difficulty === 'expert') { tilesPerRow = 3; skullsPerRow = 2; }
  else if (difficulty === 'master') { tilesPerRow = 4; skullsPerRow = 3; }
  
  // Stretch hash entropy using SHA256 looping securely
  let stream = hash;
  
  let hashIndex = 0;
  for (let i = 0; i < rows; i++) {
    const rowSkulls: number[] = [];
    while (rowSkulls.length < skullsPerRow) {
      if (hashIndex * 2 + 2 > stream.length) {
        stream += CryptoJS.SHA256(stream).toString(CryptoJS.enc.Hex);
      }
      
      const byte = parseInt(stream.slice(hashIndex * 2, hashIndex * 2 + 2), 16);
      hashIndex++;
      const pos = byte % tilesPerRow;
      
      if (!rowSkulls.includes(pos)) {
        rowSkulls.push(pos);
      }
    }
    const row: number[] = [];
    for (let j = 0; j < tilesPerRow; j++) {
      row.push(rowSkulls.includes(j) ? 0 : 1); // 0 is skull, 1 is egg
    }
    board.push(row);
  }
  return board;
}

/* 
  5. BLACKJACK
*/
type Suit = 'Clubs' | 'Diamonds' | 'Hearts' | 'Spades';
type Value = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

export type CardType = {
  value: Value;
  suit: Suit;
};

export function getBlackjackDeck(serverSeed: string, clientSeed: string, nonce: number): CardType[] {
  const hash = generateHMAC(serverSeed, clientSeed, nonce);
  
  const suits: Suit[] = ['Hearts', 'Diamonds', 'Clubs', 'Spades'];
  const values: Value[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
  
  const deck: CardType[] = [];
  for (const suit of suits) {
    for (const value of values) {
      deck.push({ value, suit });
    }
  }
  
  // Stretch the hash entropy to safely cover 52 shuffle operations (52 * 8 chars = 416 length needed)
  let stream = hash;
  while (stream.length < 416) {
    stream += CryptoJS.SHA256(stream).toString(CryptoJS.enc.Hex);
  }
  
  // Standard Fisher-Yates
  for (let i = deck.length - 1; i > 0; i--) {
    const chunk = stream.slice((51 - i) * 8, (51 - i) * 8 + 8);
    const randomInt = parseInt(chunk, 16);
    const j = randomInt % (i + 1);
    
    // Swap
    const temp = deck[i];
    deck[i] = deck[j];
    deck[j] = temp;
  }
  
  return deck;
}

/* 
  6. MINES
*/
export function getMinesBoard(
  serverSeed: string,
  clientSeed: string,
  nonce: number,
  mineCount: number,
): number[] {
  const hash = generateHMAC(serverSeed, clientSeed, nonce);
  const board = new Array(25).fill(0); // 0 for safe, 1 for mine

  // Fill first mineCount with 1s
  for (let i = 0; i < mineCount; i++) {
    board[i] = 1;
  }

  // Stretch the hash entropy
  let stream = hash;
  while (stream.length < 200) {
    stream += CryptoJS.SHA256(stream).toString(CryptoJS.enc.Hex);
  }

  // Shuffle using Fisher-Yates
  for (let i = 24; i > 0; i--) {
    const chunk = stream.slice((24 - i) * 8, (24 - i) * 8 + 8);
    const randomInt = parseInt(chunk, 16);
    const j = randomInt % (i + 1);

    // Swap
    const temp = board[i];
    board[i] = board[j];
    board[j] = temp;
  }

  return board;
}
