# 🎵 Custom Spotify Wrapped 2025

A production-ready, personalized music year-in-review web app that clones and extends the official Spotify Wrapped 2025 experience. Built with **Next.js 15**, **TypeScript**, **Tailwind CSS**, **Prisma**, and **Framer Motion**.

![Status](https://img.shields.io/badge/status-in%20development-yellow)
![Next.js](https://img.shields.io/badge/Next.js-15-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED)

---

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

---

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

## 🔧 Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS + custom design system |
| UI Primitives | Radix UI + shadcn/ui patterns |
| Animation | Framer Motion |
| Database | Prisma + SQLite |
| Auth | Custom (PKCE OAuth + OTP + Sessions) |
| Effects | canvas-confetti, html2canvas |
| Icons | Lucide React |
| Containerisation | Docker + Docker Compose |

---

## 📋 Prerequisites

Before you begin, make sure you have:

| Tool | Minimum Version | Check Command |
|------|-----------------|---------------|
| [Git](https://git-scm.com/) | 2.x | `git --version` |
| [Docker](https://docs.docker.com/get-docker/) | 20.x | `docker --version` |
| [Docker Compose](https://docs.docker.com/compose/) | 2.x | `docker compose version` |

> **Note:** On AWS EC2, you'll install Docker during setup (see Section 3 below).

You also need a **Spotify Developer App**:
1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Create an app (or use an existing one)
3. Copy the **Client ID** and **Client Secret**
4. Add the **Redirect URI** that matches your deployment (see below)

---

## 🚀 Section 1 — Run Locally with Docker

### Step 1: Clone the repository

```bash
git clone https://github.com/<your-username>/SpotWrapped.git
cd SpotWrapped
```

### Step 2: Create your `.env` file

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
DATABASE_URL="file:/app/data/spotwrapped.db?mode=rwc"
SPOTIFY_CLIENT_ID="your_spotify_client_id"
SPOTIFY_CLIENT_SECRET="your_spotify_client_secret"
SPOTIFY_REDIRECT_URI="http://127.0.0.1:3000/api/auth/spotify"
SESSION_SECRET="your-session-secret-min-32-chars-long"
NEXT_PUBLIC_APP_URL="http://127.0.0.1:3000"
NODE_ENV="development"
```

> **Important:** Make sure the Redirect URI here matches what's configured in your [Spotify Developer Dashboard](https://developer.spotify.com/dashboard).

### Step 3: Build and start the container

```bash
docker compose up --build -d
```

This will:
1. Install all npm dependencies
2. Generate the Prisma client
3. Build the Next.js app in standalone mode
4. Start the production server on port **3000**
5. Automatically run `prisma db push` to initialise the SQLite database

### Step 4: Verify it's running

```bash
# Check container status
docker compose ps

# View logs
docker compose logs -f spotwrapped
```

Open **http://127.0.0.1:3000** in your browser.

### Useful Docker Commands

```bash
# Stop the app
docker compose down

# Stop and delete the database volume
docker compose down -v

# Rebuild after code changes
docker compose up --build -d

# Shell into the running container
docker compose exec spotwrapped sh
```

---

## 📤 Section 2 — Push to GitHub

### Step 1: Initialise Git (if not done already)

```bash
git init
```

### Step 2: Verify `.gitignore`

Make sure the following are in your `.gitignore` (they already are by default):

```
node_modules/
.next/
.env*
prisma/dev.db
*.tsbuildinfo
```

> **⚠️ Never commit `.env` — it contains secrets.**

### Step 3: Commit your code

```bash
git add .
git commit -m "feat: add Docker support for SpotWrapped"
```

### Step 4: Create a GitHub repository

1. Go to [GitHub → New Repository](https://github.com/new)
2. Name it (e.g. `SpotWrapped`)
3. **Do NOT** initialise with a README (you already have one)
4. Copy the remote URL

### Step 5: Push

```bash
git remote add origin https://github.com/<your-username>/SpotWrapped.git
git branch -M main
git push -u origin main
```

---

## ☁️ Section 3 — Deploy on AWS EC2

### 3.1 — Launch an EC2 Instance

1. Log in to [AWS Console → EC2](https://console.aws.amazon.com/ec2/)
2. Click **Launch Instance**
3. Configure:

   | Setting | Recommended Value |
   |---------|-------------------|
   | **Name** | `spotwrapped` |
   | **AMI** | Amazon Linux 2023 or Ubuntu 22.04 LTS |
   | **Instance type** | `t2.micro` (free tier) or `t3.small` |
   | **Key pair** | Create or select an existing `.pem` key |
   | **Security group** | Allow **SSH (22)**, **HTTP (80)**, **HTTPS (443)**, and **Custom TCP (3000)** |

4. Click **Launch Instance**

### 3.2 — Connect to Your Instance

```bash
# Make the key read-only (first time only)
chmod 400 your-key.pem

# SSH into the instance
ssh -i your-key.pem ec2-user@<your-ec2-public-ip>
# (use ubuntu@ instead of ec2-user@ if you chose Ubuntu AMI)
```

### 3.3 — Install Docker & Docker Compose

**Amazon Linux 2023:**

```bash
# Update system
sudo dnf update -y

# Install Docker
sudo dnf install -y docker
sudo systemctl start docker
sudo systemctl enable docker

# Add your user to the docker group (avoid needing sudo)
sudo usermod -aG docker $USER

# Install Docker Compose plugin
sudo mkdir -p /usr/local/lib/docker/cli-plugins
sudo curl -SL https://github.com/docker/compose/releases/latest/download/docker-compose-linux-x86_64 \
  -o /usr/local/lib/docker/cli-plugins/docker-compose
sudo chmod +x /usr/local/lib/docker/cli-plugins/docker-compose

# Apply group changes (or log out and back in)
newgrp docker

# Verify
docker --version
docker compose version
```

**Ubuntu 22.04:**

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
sudo apt install -y docker.io docker-compose-v2
sudo systemctl start docker
sudo systemctl enable docker

# Add your user to the docker group
sudo usermod -aG docker $USER
newgrp docker

# Verify
docker --version
docker compose version
```

### 3.4 — Clone Your Repository

```bash
# Install Git (if not already present)
sudo dnf install -y git    # Amazon Linux
# sudo apt install -y git  # Ubuntu

# Clone
git clone https://github.com/<your-username>/SpotWrapped.git
cd SpotWrapped
```

### 3.5 — Create the `.env` File on EC2

```bash
cp .env.example .env
nano .env
```

Update with **production values**:

```env
DATABASE_URL="file:/app/data/spotwrapped.db?mode=rwc"
SPOTIFY_CLIENT_ID="your_spotify_client_id"
SPOTIFY_CLIENT_SECRET="your_spotify_client_secret"
SPOTIFY_REDIRECT_URI="http://<your-ec2-public-ip>:3000/api/auth/spotify"
SESSION_SECRET="generate-a-strong-random-secret-here-min-32-chars"
NEXT_PUBLIC_APP_URL="http://<your-ec2-public-ip>:3000"
NODE_ENV="production"
```

> **⚠️ Important:** Update the **Redirect URI** in your [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) to match:
> ```
> http://<your-ec2-public-ip>:3000/api/auth/spotify
> ```

### 3.6 — Build and Start

```bash
docker compose up --build -d
```

> First build may take 3–5 minutes on a `t2.micro`.

### 3.7 — Verify Deployment

```bash
# Check status
docker compose ps

# View logs
docker compose logs -f spotwrapped

# Quick health check
curl http://localhost:3000
```

Open **http://\<your-ec2-public-ip\>:3000** in your browser. 🎉

---

## 🔄 Section 4 — Updating the Deployment

When you push new changes to GitHub, update the EC2 instance like this:

```bash
# SSH into EC2
ssh -i your-key.pem ec2-user@<your-ec2-public-ip>

# Pull latest code
cd SpotWrapped
git pull origin main

# Rebuild and restart
docker compose up --build -d
```

---

## 🔒 Section 5 — Production Hardening (Optional but Recommended)

### 5.1 — Use a Domain Name + HTTPS with Nginx

Install Nginx as a reverse proxy in front of the app:

```bash
sudo dnf install -y nginx    # Amazon Linux
# sudo apt install -y nginx  # Ubuntu

sudo systemctl start nginx
sudo systemctl enable nginx
```

Create `/etc/nginx/conf.d/spotwrapped.conf`:

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo nginx -t
sudo systemctl reload nginx
```

Then add free HTTPS with Let's Encrypt:

```bash
sudo dnf install -y certbot python3-certbot-nginx   # Amazon Linux
# sudo apt install -y certbot python3-certbot-nginx  # Ubuntu

sudo certbot --nginx -d yourdomain.com
```

After HTTPS is set up, update your `.env`:

```env
SPOTIFY_REDIRECT_URI="https://yourdomain.com/api/auth/spotify"
NEXT_PUBLIC_APP_URL="https://yourdomain.com"
```

And update the Redirect URI in Spotify Developer Dashboard to match.

Then rebuild:

```bash
docker compose up --build -d
```

### 5.2 — Auto-Restart on Reboot

The `docker-compose.yml` already has `restart: unless-stopped`, so the container will auto-restart after an EC2 reboot — as long as Docker itself starts on boot:

```bash
sudo systemctl enable docker
```

### 5.3 — Firewall: Close Port 3000 (if using Nginx)

If you set up Nginx, remove the **Custom TCP 3000** rule from your EC2 Security Group so traffic only enters through port 80/443.

---

## 🐳 Docker File Reference

| File | Purpose |
|------|---------|
| `Dockerfile` | Multi-stage build: deps → build → minimal production image |
| `docker-compose.yml` | Service config: builds image, maps port, mounts SQLite volume |
| `.dockerignore` | Excludes `node_modules`, `.next`, `.git`, etc. from build context |

### Docker Compose Services

```yaml
services:
  spotwrapped:
    ports: "3000:3000"
    volumes: spotwrapped-data → /app/data  (SQLite persistence)
    env_file: .env
```

---

## 🛠️ Troubleshooting

| Problem | Solution |
|---------|----------|
| Container exits immediately | Run `docker compose logs spotwrapped` to check errors |
| Port 3000 not accessible on EC2 | Check Security Group has Custom TCP 3000 inbound rule |
| Spotify login fails | Verify Redirect URI in `.env` matches Spotify Dashboard exactly |
| Database errors | Run `docker compose exec spotwrapped node node_modules/prisma/build/index.js db push` |
| Out of disk space on EC2 | Run `docker system prune -a` to clean old images |
| Build too slow on `t2.micro` | Use `t3.small` or higher, or build locally and push the image |

---

## 📄 License

MIT
