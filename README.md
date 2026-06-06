# Plinko Lab - Provably-Fair Plinko Game

[![Live Demo](https://img.shields.io/badge/Live-Demo-green)](YOUR_LIVE_URL)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)

A fully provably-fair Plinko game built with Next.js, featuring deterministic RNG, server-side verification, and smooth animations.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Live Demo](#live-demo)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Provably-Fair Protocol](#provably-fair-protocol)
- [Setup & Installation](#setup--installation)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
- [Testing](#testing)
- [AI Usage](#ai-usage)
- [Time Log](#time-log)
- [Future Improvements](#future-improvements)
- [License](#license)

## 🎮 Overview

Plinko Lab is an interactive Plinko game that implements a **provably-fair** gambling mechanism. Every game outcome is:

- **Deterministic** - Same inputs always produce same result
- **Verifiable** - Anyone can verify the fairness of any round
- **Replayable** - Complete round data stored for verification

The game uses a commit-reveal protocol with SHA256 hashing and a deterministic xorshift32 PRNG to ensure no tampering with game outcomes.

## ✨ Features

### Core Gameplay

- **12-row Plinko board** with triangular peg layout
- **13 payout bins** with symmetric multipliers
- **Configurable drop column** (0-12)
- **Realistic ball animation** with peg collisions
- **Sound effects** with mute toggle
- **Responsive design** (mobile + desktop)

### Provably-Fair System

- **Commit-reveal RNG protocol** using SHA256
- **Deterministic outcome engine** (xorshift32 PRNG)
- **Verifier page** to validate any round
- **Complete round logging** in PostgreSQL
- **Replay capability** with stored path data

### UX Enhancements

- Keyboard controls (←/→ to change column, Space to drop)
- Reduced motion support (respects `prefers-reduced-motion`)
- Confetti celebration on landing
- Peg collision sounds with volume control
- Smooth 60fps animations

### Easter Eggs

- **TILT Mode** (press 'T') - Board rotates with vintage arcade effect
- **Debug Grid** (press 'G') - Overlay showing peg positions and RNG values

## 🔗 Live Demo

- **Game:** [YOUR_VERCEL_URL](YOUR_VERCEL_URL)
- **Verifier:** [YOUR_VERCEL_URL/verify](YOUR_VERCEL_URL/verify)

## 🛠 Tech Stack

| Category     | Technology              | Purpose                  |
| ------------ | ----------------------- | ------------------------ |
| **Frontend** | Next.js 14 (App Router) | React framework with SSR |
|              | TypeScript              | Type safety              |
|              | Tailwind CSS            | Styling                  |
|              | Framer Motion           | Smooth animations        |
| **Backend**  | Next.js API Routes      | Serverless endpoints     |
|              | Prisma ORM              | Database access          |
| **Database** | Supabase PostgreSQL     | Data persistence         |
| **Security** | Web Crypto API          | SHA256 hashing           |
|              | xorshift32              | Deterministic PRNG       |
| **Testing**  | Vitest                  | Unit tests               |
|              | React Testing Library   | Component tests          |

## 🏗 Architecture

```

┌─────────────────────────────────────────────────────────────┐
│ Client Browser │
├─────────────────────────────────────────────────────────────┤
│ ┌─────────────┐ ┌─────────────┐ ┌─────────────────────┐ │
│ │ Game UI │ │ Verifier │ │ Sound/Animation │ │
│ │ Board/Canvas│ │ Page │ │ Engine │ │
│ └──────┬──────┘ └──────┬──────┘ └──────────┬──────────┘ │
└─────────┼────────────────┼────────────────────┼─────────────┘
│ │ │
▼ ▼ ▼
┌─────────────────────────────────────────────────────────────┐
│ Next.js API Routes │
├─────────────────────────────────────────────────────────────┤
│ POST /api/rounds ──► Create round (commit) │
│ POST /api/rounds/:id/start ──► Simulate outcome │
│ POST /api/rounds/:id/reveal ──► Reveal server seed │
│ GET /api/rounds/:id ──► Get round details │
│ GET /api/verify ──► Verify any round │
└──────────────────────────────┬──────────────────────────────┘
│
▼
┌─────────────────────────────────────────────────────────────┐
│ Core Engine (lib/) │
├─────────────────────────────────────────────────────────────┤
│ ┌────────────┐ ┌────────────┐ ┌──────────────────────┐│
│ │ prng.ts │ │ hash.ts │ │ pegMap.ts ││
│ │ xorshift32 │ │ SHA256 │ │ Bias generation ││
│ └────────────┘ └────────────┘ └──────────────────────┘│
│ ┌────────────────────────────────────────────────────────┐ │
│ │ pathfinder.ts │ commitReveal.ts │ Deterministic │ │
│ │ Path simulation│ Fairness layer │ Round simulation │ │
│ └────────────────────────────────────────────────────────┘ │
└──────────────────────────────┬──────────────────────────────┘
│
▼
┌─────────────────────────────────────────────────────────────┐
│ Supabase (PostgreSQL) │
├─────────────────────────────────────────────────────────────┤
│ Round table: id, status, seeds, pegMapHash, pathJson, etc │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow (Provably-Fair Game)

#### COMMIT Phase

- **Client ──► Server:** (no input)
- **Server ──► Client:** `{ roundId, commitHex, nonce }`  
  _(Server stores serverSeed secretly)_

#### START Phase

- **Client ──► Server:** `{ clientSeed, betCents, dropColumn }`
- **Server calculates:** `combinedSeed = SHA256(serverSeed:clientSeed:nonce)`
- **Server runs deterministic PRNG** to determine outcome
- **Server ──► Client:** `{ pegMapHash, path, binIndex, payout }`

#### REVEAL Phase

- **Client ──► Server:** (request)
- **Server ──► Client:** `{ serverSeed }`
- **Client verifies:** `SHA256(serverSeed:nonce) === commitHex`
- **Client re-runs PRNG** to verify outcome matches

#### VERIFY Phase (anyone)

- **User inputs:** `serverSeed, clientSeed, nonce, dropColumn`
- **System recomputes:** `commitHex, combinedSeed, pegMapHash, binIndex`
- **System compares** with stored round _(if roundId provided)_

## 🔐 Provably-Fair Protocol

### How It Works

1. **Commitment**:
   Server generates random `serverSeed` and `nonce`, sends only `SHA256(serverSeed:nonce)` to client
2. **Player Input**:
   Client provides `clientSeed` (any string they choose)
3. **Deterministic Generation**:
   combinedSeed = SHA256(serverSeed:clientSeed:nonce)
   PRNG = xorshift32(first 4 bytes of combinedSeed)
4. **Game Logic**: All randomness (peg biases + path decisions) comes from this PRNG
5. **Verification**: After server reveals `serverSeed`, anyone can re-run the exact same calculations

### Random Number Generation

**Algorithm**: xorshift32 (George Marsaglia, 2003)

- **Period**: 2^32 - 1
- **Speed**: Extremely fast (microseconds)
- **Determinism**: 100% reproducible with same seed

```typescript
// PRNG implementation
seed ^= seed << 13;
seed ^= seed >>> 17;
seed ^= seed << 5;
return seed / 4294967296; // Convert to [0,1)
```

### Peg Map Generation

For each peg (row r has r+1 pegs):

```text
leftBias = 0.5 + (rand() - 0.5) * 0.2
Range: [0.4, 0.6]
```

Rounded to 6 decimal places for stable JSON hashing

### Path Simulation

```typescript
pos = 0 (number of Right moves)
for row = 0 to 11:
  pegIndex = min(pos, row)
  bias = pegMap[row][pegIndex] + (dropColumn - 6) * 0.01
  if rand() < bias: pos unchanged (Left)
  else: pos++ (Right)
finalBin = pos

```

### Test Vectors (Verified)

```typescript
// Inputs
serverSeed = "b2a5f3f32a4d9c6ee7a8c1d33456677890abcdeffedcba0987654321ffeeddcc"
nonce = "42"
clientSeed = "candidate-hello"
dropColumn = 6

// Expected outputs
commitHex = "bb9acdc67f3f18f3345236a01f0e5072596657a9005c7d8a22cff061451a6b34"
combinedSeed = "e1dddf77de27d395ea2be2ed49aa2a59bd6bf12ee8d350c16c008abd406c07e0"
first PRNG values = [0.1106166649, 0.7625129214, 0.0439292176, ...]
finalBin = 6
```

## 🚀 Setup & Installation

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account (free tier)

---

### Local Development

#### 1. Clone the repository

```bash
git clone https://github.com/md-danishraza/plinko-lab.git
cd plinko-lab
```

#### 2. Install dependencies

```bash
npm install
```

#### 3. Set up environment variables

```bash
cp .env.example .env.local
# Edit .env.local with your Supabase credentials
```

#### 4. Set up database

```bash
npx prisma generate
npx prisma db push
```

#### 5. Run development server

```bash
npm run dev
```

#### 6. Open browser

http://localhost:3000

### Production Deployment

- Push to GitHub
- Connect to Vercel
- Add environment variables in Vercel dashboard
- Deploy

#### 🔧 Environment Variables

```env

# Supabase PostgreSQL Connection

DATABASE_URL="postgresql://postgres.YOUR_REF:YOUR_PASSWORD@db.YOUR_REF.supabase.co:5432/postgres"

# Next.js

NEXT_PUBLIC_APP_URL="http://localhost:3000" # Change for production
```

### 📡 API Endpoints

Create Round

```http
POST /api/rounds
Response:

json
{
  "roundId": "clx123...",
  "commitHex": "a1b2c3...",
  "nonce": "1703123456789-abc123",
  "status": "CREATED"
}
```

Start Round

```http
POST /api/rounds/:id/start
Content-Type: application/json

{
  "clientSeed": "my-random-string",
  "betCents": 100,
  "dropColumn": 6
}
Response:

json
{
  "roundId": "clx123...",
  "pegMapHash": "d4e5f6...",
  "path": ["L", "R", "L", ...],
  "binIndex": 6,
  "payoutMultiplier": 0.5,
  "payoutCents": 50
}
```

Reveal Round

```
http
POST /api/rounds/:id/reveal
Response:

json
{
  "serverSeed": "f1e2d3...",
  "nonce": "1703123456789-abc123",
  "commitHex": "a1b2c3...",
  "revealedAt": "2024-01-15T10:30:00Z"
}
```

Get Round

```
http
GET /api/rounds/:id
```

Verify Round

```
http
GET /api/verify?serverSeed=...&clientSeed=...&nonce=...&dropColumn=6
```

List Rounds

```
http
GET /api/rounds?limit=20
```

#### 🧪 Testing

Run Tests

```bash
# Run all tests
npm run test

# Run with UI
npm run test:ui

# Run specific test file
npm run test -- tests/engine.test.ts

# Run with coverage
npm run test:coverage
```

#### Test Coverage

- ✅ PRNG determinism (xorshift32)
- ✅ SHA256 hashing
- ✅ Peg map generation
- ✅ Path simulation
- ✅ Commit-reveal flow
- ✅ API endpoints
- ✅ Verification logic

#### Key Test Cases

1. PRNG Determinism

```typescript
// Same seed = same sequence
const prng1 = createPRNG("e1dddf77");
const prng2 = createPRNG("e1dddf77");
expect(prng1.next()).toBe(prng2.next()); // ✅ Passes
```

2. SHA256 Hashing

```typescript
// Commit hash verification
const commit = await sha256(`${serverSeed}:${nonce}`);
const isValid = await verifyCommit(serverSeed, nonce, commit);
expect(isValid).toBe(true); // ✅ Passes
```

3. Peg Map Generation

```typescript
// Biases in correct range [0.4, 0.6]
const pegMap = generatePegMap(prng, 12);
expect(pegMap.biases[0][0]).toBeCloseTo(0.422123, 6); // ✅ Passes
```

4. Path Simulation

```typescript
// Deterministic outcome
const result = simulatePath(prng, pegMap, 6, 12);
expect(result.finalBin).toBe(6); // ✅ Passes
```

### 🤖 AI Usage

#### Transparency Statement

This project was developed with assistance from AI (Claude 3.5 Sonnet) as part of the Daphnis Labs internship assignment.  
AI was used as a productivity tool, not as a replacement for understanding the core concepts.

---

#### Where AI Was Used

| Phase    | AI Assistance Level | What AI Helped With                              | What I Implemented Myself                                |
| -------- | ------------------- | ------------------------------------------------ | -------------------------------------------------------- |
| Setup    | Medium              | Initial project structure, package.json scripts  | Database connection debugging, environment configuration |
| Engine   | Medium              | xorshift32 implementation, SHA256 wrappers       | Fixing serverSeed typo in test vectors                   |
| Fairness | Medium              | `simulateRound` function design, test structure  | Verification logic, error handling, edge cases           |
| API      | Low                 | Route handler boilerplate                        | Input validation, database queries, state management     |
| UI       | High                | Framer Motion animation patterns, Canvas drawing | Sound integration, Easter eggs, theme customization      |
| Testing  | Medium              | Test structure and assertions                    | Debugging test vector mismatches                         |

---

#### Key Prompts Used

- "Implement xorshift32 PRNG that takes hex seed and returns numbers in [0,1)"
- "Write test vectors matching the assignment's expected outputs"
- "Debug why commitHex doesn't match - help me find the typo in serverSeed"
- "Create Plinko board with Canvas and Framer Motion animations"
- _"Implement provably-fair commit-reveal protocol with SHA256"_

---

#### What I Changed/Improved from AI Suggestions

| AI Suggestion                 | My Change                              | Reason                                                     |
| ----------------------------- | -------------------------------------- | ---------------------------------------------------------- |
| Use Matter.js for physics     | Used keyframe-based animation          | Simpler, deterministic, matches provably-fair requirements |
| Store full peg map in DB      | Store only `pegMapHash`                | Storage optimization, still verifiable                     |
| Client-side only verification | Server-side + client-side verification | Security, prevent tampering                                |
| Simple button styling         | MX-Brutalist theme with shadows        | Better visual appeal, matches assignment aesthetic         |

---

#### Critical Debugging (No AI Help)

The following issues were solved manually:

- **Test Vector Mismatch** – Found that `serverSeed` was missing `ff` characters
- **Database Connection** – Fixed Supabase SSL and pooling configuration
- **Animation Double-Fire** – Added `hasCompletedRef` to prevent duplicate callbacks
- **Keyboard Controls** – Implemented custom hook with proper event handling

---

#### Reflection

AI was most helpful for:

- ⚡ Boilerplate generation (saved ~3 hours)
- 📐 Algorithm implementation (PRNG, peg map formula)
- 🧪 Testing patterns and structure

AI was least helpful for:

- 🐛 Debugging environment-specific issues (database, Web Crypto API)
- 🎨 Fine-tuning animations (required manual adjustment)
- 🔍 Finding the exact test vector typo (manual investigation)

---

#### AI Usage Guidelines Followed

- ✅ Documented all AI interactions transparently
- ✅ Understood and could explain every line of AI-generated code
- ✅ Modified AI suggestions to fit project requirements
- ✅ Did NOT blindly copy-paste without understanding

### ⏱️ Time Log

```
████████░░ Setup & Database (1h)
████████████░░░░ Engine Development (2.5h)
████░░░░░░░░░░ Fairness Layer (1h)
██████░░░░░░░░ API Routes (1.5h)
████████████░░ UI/UX Development (2.5h)
████░░░░░░░░░░ Polish & Easter Eggs (1h)
██░░░░░░░░░░░░ Documentation (0.5h)
```

### 📝 License

MIT License - feel free to use this code for learning or commercial purposes.

### 🙏 Acknowledgments

- Assignment designed by Daphnis Labs
- xorshift32 algorithm by George Marsaglia
- SHA256 via Web Crypto API
- Icons and sounds from open-source libraries

#### 📞 Contact

For questions or feedback:

GitHub Issues: Create an issue
