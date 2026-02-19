# 🎵 Custom Spotify Wrapped 2025

A production-ready, personalized music year-in-review web app that clones and extends the official Spotify Wrapped 2025 experience. Built with **Next.js 15**, **TypeScript**, **Tailwind CSS**, **Prisma**, and **Framer Motion**.

![Status](https://img.shields.io/badge/status-in%20development-yellow)
![Next.js](https://img.shields.io/badge/Next.js-15-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)

## ✨ Features

### Core Experience
- **Immersive Story Mode** — Scroll-snap vertical story with swipe/keyboard navigation
- **9 Story Slides** — Minutes opener, Top Songs (with quiz), Top Artists (fan leaderboard %), Top Albums, Top Genres, Listening Age, Wrapped Clubs, Expanded Stats, Share
- **30s Audio Previews** — Play song previews with volume fade-in/out
- **Confetti & Particles** — Celebratory effects on big stat reveals
- **Dynamic Gradients** — Per-section vibrant color themes

### 2025-Specific Features
- **Top Albums** — New in 2025 (≥70% of tracks across ≥3 albums)
- **6 Wrapped Clubs** — Soft Hearts, Club Serotonin, Full Charge Crew, Grit Collective, Cosmic Stereo, Cloud State Society (with roles: Recruiter, Leader, Curator, Explorer, Devotee)
- **Listening Age** — Your music era personality
- **Top Song Quiz** — "Can you guess your #1?" mini-game
- **Fan Leaderboard** — "Top 0.05% of listeners" for top artists

### Data & Auth
- **Spotify OAuth 2.0 (PKCE)** — Secure token exchange, auto-refresh
- **Email OTP Login** — Rate-limited, CAPTCHA-ready
- **Guest Mode** — Ephemeral sessions, no DB persistence
- **JSON Upload** — Drag-drop StreamingHistory\*.json processing (pure JS/TS)
- **Multi-Spotify Accounts** — Link multiple accounts
- **AES-256-GCM Token Encryption** — Tokens encrypted at rest
- **GDPR Account Deletion** — Full data wipeout

### Sharing & Export
- **html2canvas Screenshots** — Save story slides as images
- **Web Share API** — Native sharing on mobile
- **Twitter Integration** — One-click tweet with stats

### Accessibility & Performance
- **ARIA Landmarks** — Carousel pattern, live regions
- **High Contrast Mode** — `prefers-contrast: high` support
- **Reduced Motion** — `prefers-reduced-motion` support
- **Mobile-First** — Touch/swipe optimized, responsive

## 🏗️ Architecture

```
src/
├── app/                          # Next.js App Router
│   ├── layout.tsx                # Root (Inter font, metadata, dark theme)
│   ├── globals.css               # Design tokens + animations
│   ├── page.tsx                  # Landing hero
│   ├── actions.ts                # Server actions (auth, profile, GDPR)
│   ├── (auth)/login/             # Email OTP + Spotify OAuth + Guest
│   ├── (dashboard)/              # Dashboard, Upload, Accounts
│   ├── wrapped/[year]/           # Story playback
│   └── api/                      # Route handlers (auth, wrapped, export)
├── components/
│   ├── story/                    # StoryContainer + 9 slide components
│   └── shared/                   # AnimatedCounter, Gradients, Confetti, Particles
├── lib/                          # Core logic
│   ├── prisma.ts                 # Singleton client
│   ├── spotify.ts                # OAuth PKCE + API
│   ├── auth.ts                   # Sessions + OTP
│   ├── encryption.ts             # AES-256-GCM
│   ├── processing.ts             # JSON → Wrapped data
│   └── utils.ts                  # cn() + helpers
├── hooks/                        # useAudioPreview, useWrappedData
├── types/                        # Shared TypeScript interfaces
└── middleware.ts                 # Auth guard
```

## 🚀 Getting Started

```bash
# 1. Clone & install
git clone <repo-url>
cd spotify-wrapped-2025
npm install

# 2. Set up environment
cp .env.example .env
# Fill in: DATABASE_URL, SPOTIFY_CLIENT_ID/SECRET, ENCRYPTION_KEY, SESSION_SECRET

# 3. Set up database
npx prisma generate
npx prisma db push

# 4. Run dev server
npm run dev
```

## 📋 Implementation Roadmap

### Phase 1 ✅ — Foundation
Auth (OTP + OAuth + Guest) → Database schema → Session management → Middleware

### Phase 2 ✅ — Data Layer
Spotify API integration → JSON upload processing → Token encryption → Wrapped generation

### Phase 3 ✅ — Story UI
Scroll-snap container → All 9 slides → Animations → Audio previews → Confetti

### Phase 4 — Polish (Next)
- E2E tests (Playwright)
- Redis caching for API calls
- PWA manifest + service worker
- Video export (FFmpeg.wasm)
- Playlist generation link

### Phase 5 — Stretch Goals
- **Wrapped Party** — Multiplayer compare via shareable session code
- **Top Podcasts / Audiobooks** — Optional additional slides
- **Listening Archive** — Peak days, energetic moments deep-dive
- **Multi-year Trends** — Year-over-year comparison charts
- **Google/Apple OAuth** — Additional login providers

## 🔧 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS + custom design system |
| UI Primitives | Radix UI + shadcn/ui patterns |
| Animation | Framer Motion |
| Database | Prisma + PostgreSQL |
| Auth | Custom (PKCE OAuth + OTP + Sessions) |
| Effects | canvas-confetti, html2canvas |
| Icons | Lucide React |
| Deployment | Vercel-ready |

## 📄 License

MIT
