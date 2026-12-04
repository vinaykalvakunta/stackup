# STACKUP 2026 – Live Meme Quiz Platform

A Kahoot-inspired multiplayer meme quiz for 25-30 participants with QR code joining, live leaderboard, and AWS goodies for the top 3 winners.

## Features

- **QR Code Joining**: Each question generates a unique QR code. Participants scan to join and answer on their phones.
- **Participant Registration**: Collects full name, college name, email, and optional team name before allowing answers.
- **Live Host Dashboard**: Admin interface at `/admin` to create questions, control quiz flow, and monitor participants in real-time.
- **Projector View**: Large-screen display at `/display` showing questions, memes, QR codes, countdown timer, and live leaderboard.
- **Mobile Participant Interface**: Touch-friendly answer buttons, instant feedback, and submission confirmation.
- **8 Meme Themes**: Ravikishan – Money Follows, Halku Re, Depression with Guess, Ghee Khatam, CID Parody, Ek Kachori Do Samosa, Yeh Kya Bakre Ho?, CID Gali.
- **Smart Scoring System**: 10 points for correct answers, 20 points for bonus questions, 0 for incorrect. All scoring happens server-side via Postgres trigger.
- **Real-Time Leaderboard**: Updates live as participants answer. Supports 30+ simultaneous players.
- **Winners' Podium**: Animated final screen highlighting the top 3 participants who receive AWS goodies.
- **Duplicate Prevention**: Enforces one answer per participant per question via database constraint.
- **Security**: Correct answers hidden from participants using Row Level Security. QR tokens are crypto-random UUIDs.

## Tech Stack

- **Frontend**: React 18 + Vite 5
- **Styling**: Tailwind CSS with custom dark purple/neon theme
- **Backend & Database**: Supabase (Postgres + Realtime subscriptions)
- **Routing**: react-router-dom v6
- **QR Generation**: qrcode.react
- **Animations**: framer-motion
- **Icons**: lucide-react
- **Notifications**: react-hot-toast
- **CSV Export**: papaparse

## Prerequisites

- Node.js 18+ and npm
- Supabase account (free tier works fine)

## Setup Instructions

### 1. Clone or Download the Project

```bash
git clone <your-repo-url>
cd stackup-meme-quiz
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Wait for the project to provision (takes ~2 minutes).

### 4. Run the SQL Migration

1. Open your Supabase project dashboard.
2. Navigate to **SQL Editor** in the left sidebar.
3. Click **New Query**.
4. Copy the entire contents of `supabase/migrations/001_initial_schema.sql` and paste it into the editor.
5. Click **Run** to execute the migration.

This creates 4 tables (`quiz_questions`, `participants`, `answers`, `quiz_state`), a scoring trigger, the `leaderboard_view`, and Row Level Security policies.

### 5. Load the Seed Data

1. In the Supabase SQL Editor, create another new query.
2. Copy the entire contents of `supabase/seed.sql` and paste it.
3. Click **Run** to load the 8 meme questions.

### 6. Configure Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Open `.env` and fill in your Supabase credentials:
   - **VITE_SUPABASE_URL**: Found in Supabase Dashboard → Settings → API → Project URL
   - **VITE_SUPABASE_ANON_KEY**: Found in Supabase Dashboard → Settings → API → Project API keys → `anon` `public`

Example:
```env
VITE_SUPABASE_URL=https://abcdefgh12345678.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 7. Start the Development Server

```bash
npm run dev
```

### 8. Open the App

Navigate to [http://localhost:5173](http://localhost:5173) in your browser.

## Usage

The application has three main routes:

### `/admin` – Host Dashboard

- **Purpose**: Control center for the quiz host.
- **Features**:
  - Create, edit, and delete quiz questions.
  - Upload meme images and configure answer options.
  - Start questions and control the quiz flow through 5 phases: lobby → question_active → answer_reveal → leaderboard → finished.
  - Monitor participant count and answer submissions in real-time.
  - Download participant list as CSV for record-keeping.
  - Reset quiz to start over.

### `/display` – Projector View

- **Purpose**: Large-screen display for the audience (connect a projector or TV).
- **Features**:
  - Shows the current quiz phase.
  - Displays question text, meme image, and 4 answer options.
  - Shows QR code for participants to scan and join.
  - Live countdown timer.
  - Reveals correct answer after the timer expires.
  - Displays live leaderboard showing top 10 participants.
  - Final winners' podium with animated confetti for top 3.

### `/play/:token` – Participant View

- **Purpose**: Mobile interface for participants (accessed by scanning QR code).
- **Features**:
  - Registration form on first visit (name, college, email, team).
  - Large, colorful answer buttons optimized for touch.
  - Instant feedback after submission ("Correct! +10 pts" or "Wrong! 0 pts").
  - Prevents duplicate submissions (one answer per question).
  - Shows waiting message after answering.

## Quiz Flow

1. **Host Setup**: Host opens `/admin`, creates or verifies quiz questions are loaded.
2. **Projector Setup**: Open `/display` on a second screen or projector. It shows "Waiting to start..." in lobby phase.
3. **Start First Question**: In `/admin`, host selects a question and clicks "Start Question". The projector displays the question, meme, QR code, and countdown timer.
4. **Participants Join**: Participants scan the QR code with their phones. They register (if first time) and answer the question.
5. **Reveal Answer**: After the timer expires, host clicks "Reveal Answer". The projector highlights the correct answer in green.
6. **Show Leaderboard**: Host clicks "Show Leaderboard". The projector displays the top 10 participants with their scores.
7. **Next Question**: Host starts the next question. Repeat steps 3-6 for all 8 questions.
8. **End Quiz**: After the last question, host clicks "End Quiz". The projector shows the final winners' podium with the top 3 participants.
9. **Export Results**: Host can download the full participant list as CSV from `/admin`.

## Deployment

### Deploy to Vercel

1. Push your code to a GitHub repository.
2. Go to [vercel.com](https://vercel.com) and sign in.
3. Click **Import Project** and select your GitHub repo.
4. In the **Environment Variables** section, add:
   - `VITE_SUPABASE_URL` = your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase anon key
5. Click **Deploy**.

Your app will be live at `https://your-project-name.vercel.app`.

**Important**: Ensure your Supabase project's RLS policies are properly configured. The anon role must have:
- SELECT access to `quiz_questions` (excluding `correct_option_index`)
- INSERT access to `participants` and `answers`
- SELECT access to `quiz_state` and `leaderboard_view`

The host dashboard requires authenticated access for updating `quiz_state`.

### Deploy to Netlify

1. Push your code to GitHub.
2. Go to [netlify.com](https://netlify.com) and sign in.
3. Click **Add new site** → **Import an existing project**.
4. Connect your GitHub repo.
5. Build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
6. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
7. Click **Deploy**.

## Database Schema

### `quiz_questions`
Stores all quiz questions with meme images, answer options, correct answer index, bonus flag, points, time limit, and unique join token (UUID).

### `participants`
Stores registered participant details: name, college, email, and optional team name.

### `answers`
Records each participant's answer to a question. The `calculate_and_award_score()` trigger automatically sets `is_correct` and `points_awarded` on INSERT.

### `quiz_state`
Singleton table tracking the current quiz phase, active question, timer, and answer counts. Updated in real-time by the host.

### `leaderboard_view`
Materialized view aggregating participant scores. Recalculated on every query to reflect the latest answers.

## Security Notes

- **Correct answers are hidden from participants**: The `correct_option_index` column is excluded from anon SELECT queries. Only the trigger function (running as SECURITY DEFINER) reads it to calculate scores.
- **Scoring is server-side**: Participants cannot manipulate their scores. All scoring logic is in the Postgres trigger.
- **QR tokens are UUIDs**: Generated via `gen_random_uuid()` in the database, making them impossible to guess.
- **Row Level Security (RLS)**: Enforces who can read/write each table. Anon users can submit answers but cannot modify quiz state.
- **Duplicate prevention**: Database UNIQUE constraint on `(participant_id, question_id)` prevents double submissions.

## License

MIT License. See [LICENSE](LICENSE) for details.

## Credits

Built for **STACKUP 2026**. Meme quiz experience inspired by Kahoot.

Developed with ❤️ for the AWS community.
