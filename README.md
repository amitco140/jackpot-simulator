# Jackpot

Jackpot is a personal full-stack project for exploring real-time gameplay and independently verifiable game outcomes. It uses virtual credits only. There are no deposits, withdrawals, or real-money bets.

## How it works

- Play Blackjack, Crash, Roulette, Plinko, Dragon Tower, or Mines.
- The React frontend uses Vite and TypeScript. A NestJS backend handles the API and Socket.IO events, with account data stored in PostgreSQL through Prisma.
- The Fair Play page lets players check supported game outcomes. The server shares a hash of its seed before play and reveals the seed afterward. The verifier can check that commitment and recompute the result from the revealed seed and the inputs for that round.

## Screenshots

Captured locally with a sample account and virtual credits.

### Game lobby

The React lobby brings together six games and shows live player counts.

![Jackpot game lobby with six game cards](docs/screenshots/game-lobby.png)

### Mines

Players choose a stake in virtual credits and a mine count. The browser sends moves over Socket.IO, and the NestJS server resolves them.

![Mines controls beside a 5-by-5 game board](docs/screenshots/mines.png)

### Fair Play verifier

The verifier recomputes the Mines board in the browser from an example server seed, client seed, nonce, and mine count. It computes the SHA-256 hash of the revealed seed and reports whether it matches the commitment shown before play.

![Fair Play verifier showing example seed inputs and the reconstructed Mines board](docs/screenshots/fair-play.png)

## Run locally

You'll need Node.js 22 or later with npm, plus Docker Compose for the local PostgreSQL database.

In one terminal, from the repository root:

```sh
cd backend
npm ci
```

Copy `.env.example` to `.env` in `backend`. Replace the JWT placeholder with a locally generated secret. This command prints a random value to paste into your local file:

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Then run:

```sh
docker compose up -d --wait db
npx prisma db push
npm run start:dev
```

`prisma db push` sets up the schema in the local development database. Use a fresh local database for the demo.

In a second terminal, from the repository root:

```sh
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173`. Vite proxies API and WebSocket requests to the backend on port 3000.

Sign up with a throwaway local account. New accounts require approval. To approve your test account, run `npx prisma studio` from `backend`, open the `User` model, set `approved` to `true` for your account, and refresh the app.

Run `npm run build` in both `backend` and `frontend` to build the application. The Compose configuration and credentials in `.env.example` are for local development.

## License

The original code, documentation, and artwork in this version of Jackpot are
available under the [MIT License](LICENSE). Keep the copyright and license
notice when sharing copies or substantial portions. Third-party packages and
icons retain their own licenses. Artwork from earlier private revisions is
outside this license grant.
