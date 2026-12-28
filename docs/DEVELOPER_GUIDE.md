# Understand-First Chat: Developer Documentation

## Project Overview

**Understand-First Chat** is an AI-powered learning companion that prioritizes comprehension over progression. Built with Next.js 16, React 19, TypeScript, Supabase, and Google Gemini AI, this application implements a unique pedagogical approach where learners must demonstrate understanding through quizzes before advancing to new material.

---

## Architecture

### Tech Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| Frontend | Next.js 16 (App Router), React 19, TypeScript | Server-side rendering, type safety |
| Styling | Tailwind CSS v4, shadcn/ui | Utility-first CSS, accessible components |
| Backend | Next.js Server Actions, Supabase | Serverless functions, real-time database |
| AI | Google Gemini AI (gemini-3-flash-preview) | Chat responses, quiz generation, summaries |
| Auth | Supabase Auth | Email/password, OAuth (Google) |
| Database | PostgreSQL (Supabase) | User data, sessions, quizzes, settings |

### Directory Structure

```
/
├── app/
│   ├── page.tsx              # Main application entry point
│   ├── actions.ts            # Server actions for AI operations
│   ├── layout.tsx            # Root layout with providers
│   └── globals.css           # Global styles and Tailwind config
├── components/
│   ├── AuthScreen.tsx        # Authentication UI (login/signup)
│   ├── ChatPanel.tsx         # Main chat interface
│   ├── TrackerPanel.tsx      # Progress tracking sidebar
│   ├── QuizModal.tsx         # Interactive quiz component
│   ├── SessionHistory.tsx    # Past learning sessions
│   ├── SettingsPage.tsx      # User preferences
│   ├── Sidebar.tsx           # Navigation sidebar
│   ├── Layout.tsx            # App shell with header/tabs
│   ├── LoadingSpinner.tsx    # Loading state components
│   └── ErrorDisplay.tsx      # Error handling UI
├── lib/
│   ├── auth.ts               # Authentication server actions
│   ├── db.ts                 # Database operations
│   └── supabase/
│       ├── client.ts         # Browser Supabase client
│       ├── server.ts         # Server Supabase client
│       └── proxy.ts          # Middleware for session refresh
├── services/
│   └── gemini.ts             # Google Gemini AI integration
├── utils/
│   └── logger.ts             # Structured logging utility
├── scripts/
│   ├── 001_create_tables.sql # Database schema
│   └── 002_profile_trigger.sql # Auto-profile creation
├── types.ts                  # TypeScript interfaces
├── constants.ts              # Application constants
└── proxy.ts                  # Next.js middleware entry
```

---

## Core Concepts

### 1. Learning Sessions

A **Session** represents a focused learning journey on a single topic. Each session maintains:
- Full conversation transcript (user + AI messages)
- AI-generated summary of concepts learned
- Associated quizzes and scores
- Status tracking (active, paused, completed, archived)

```typescript
interface Session {
  sessionId: string;
  userId: string;
  topic: string;
  createdAt: number;
  lastActivityAt: number;
  status: SessionStatus;
  transcript: Message[];
  aiSummary: string;
}
```

### 2. Strict Mode & Knowledge Gating

The app's core pedagogical feature is **Strict Mode**, which locks the chat interface when a quiz is pending. Users must pass the quiz to continue learning. This prevents "understanding theater" where learners feel they understand but haven't actually internalized concepts.

```typescript
const isGated = strictMode && quizStatus === QuizStatus.PENDING;
// When isGated is true, chat input is disabled
```

### 3. Adaptive Quiz System

Quizzes are dynamically generated based on the conversation context:
- Questions target concepts discussed in the chat
- Difficulty scales (easy, medium, hard)
- Wrong answers re-queue the question for later
- Timer creates productive pressure

```typescript
interface Quiz {
  quizId: string;
  sessionId: string;
  status: QuizStatus;
  config: {
    numQuestions: number;
    timer: number;
    difficulty: Difficulty;
    strictMode: boolean;
  };
  questions: Question[];
  score: number;
}
```

---

## Data Flow

### Authentication Flow

```
User Action → AuthScreen → signIn/signUp (Server Action)
    ↓
Supabase Auth → Session Created → Cookie Set
    ↓
proxy.ts (Middleware) → Refreshes Token on Each Request
    ↓
getUser() → Returns Authenticated User
```

### Chat Flow

```
User sends message → handleSendMessage()
    ↓
Optimistic UI update (show message immediately)
    ↓
getChatResponseAction() [Server Action]
    ↓
Gemini AI generates response
    ↓
generateSummaryAction() updates AI summary
    ↓
saveSession() persists to Supabase
    ↓
Check trigger threshold → triggerQuiz() if needed
```

### Quiz Flow

```
triggerQuiz() called (manual or auto-trigger)
    ↓
generateQuizAction() [Server Action]
    ↓
Gemini AI generates questions with JSON schema
    ↓
QuizModal renders with timer
    ↓
User answers → Wrong answers re-queued
    ↓
All questions correct → onFinish() callback
    ↓
saveQuiz() persists results → Chat unlocked
```

---

## Database Schema

### Tables

**sessions**
- Stores learning conversations with full transcripts
- JSONB for transcript array (flexible schema)
- Indexed on user_id and session_id

**quizzes**
- Quiz attempts linked to sessions
- JSONB for questions and config
- Tracks score and completion time

**settings**
- Per-user preferences
- Defaults applied on profile creation

**profiles**
- User display names
- Auto-created via database trigger

### Row Level Security (RLS)

All tables implement RLS policies ensuring users can only access their own data:

```sql
CREATE POLICY "Users can view their own sessions"
  ON public.sessions FOR SELECT
  USING (auth.uid() = user_id);
```

---

## AI Integration

### Gemini Service (`services/gemini.ts`)

All AI operations run server-side only (API key never exposed):

**getChatResponse()**
- Converts transcript to Gemini content format
- Supports streaming for real-time responses
- Uses system instruction for tutor persona

**generateQuiz()**
- Uses structured output with JSON schema
- Guarantees valid question format
- Returns typed Question[] array

**generateSummary()**
- Condensed 2-3 sentence topic summary
- Updates after each conversation turn

### Server Actions (`app/actions.ts`)

```typescript
"use server"

export async function getChatResponseAction(
  transcript: Message[],
  systemPrompt: string
): Promise<string> {
  return getChatResponse(transcript, systemPrompt);
}
```

---

## State Management

The app uses React's built-in state with `useState` hooks, avoiding external state libraries:

| State | Purpose | Persistence |
|-------|---------|-------------|
| `user` | Current authenticated user | Supabase session |
| `sessions` | All user's learning sessions | Supabase DB |
| `currentSession` | Active session being viewed | Local (derived) |
| `currentQuiz` | Active quiz if any | Supabase DB |
| `settings` | User preferences | Supabase DB |
| `isOnline` | Network connectivity | Browser events |

---

## Error Handling & Logging

### Structured Logger (`utils/logger.ts`)

```typescript
logger.info("User data loaded", "DATA_SYNC", { sessionCount: 5 });
logger.error("Chat error", "CHAT", error);
logger.warn("Connection lost", "NETWORK");
```

Categories: AUTH, DB, CHAT, QUIZ, DATA_SYNC, NETWORK, SETTINGS

### Error Display Component

- **Banner**: Dismissible notification at top
- **Modal**: Full-screen error with retry action
- All errors include retry functionality

### Offline Handling

```typescript
useEffect(() => {
  window.addEventListener("online", handleOnline);
  window.addEventListener("offline", handleOffline);
}, []);
```

Visual indicator shows offline status, operations gracefully degrade.

---

## Security Considerations

1. **API Keys**: Gemini API key is server-side only (`process.env.GEMINI_API_KEY`)
2. **Authentication**: Supabase handles JWT tokens, HTTP-only cookies
3. **Authorization**: RLS policies enforce data isolation
4. **Input Validation**: TypeScript types + database constraints
5. **CSRF Protection**: Server actions have built-in protection

---

## Performance Optimizations

1. **Optimistic Updates**: Chat messages appear immediately
2. **Parallel Data Loading**: Sessions and settings load concurrently
3. **Lazy Loading**: Settings page only loads when accessed
4. **Database Indexes**: user_id and session_id indexed
5. **Auto-resize Textarea**: Dynamic height without layout thrashing

---

## Environment Variables

```env
# Supabase (required)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...

# Google Gemini AI (required, server-side only)
GEMINI_API_KEY=your-gemini-api-key

# OAuth redirect (development)
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000
```

---

## Development Setup

1. **Clone and install dependencies**
2. **Set environment variables** in v0 Vars section
3. **Run database migrations** via Supabase SQL editor
4. **Start development server**

### Running Migrations

Execute in Supabase SQL Editor:
1. `scripts/001_create_tables.sql` - Creates tables with RLS
2. `scripts/002_profile_trigger.sql` - Auto-profile creation

---

## Testing Considerations

- **Unit Tests**: Focus on quiz logic, state transitions
- **Integration Tests**: Auth flow, database operations
- **E2E Tests**: Full learning journey with quiz completion
- **AI Mocking**: Mock Gemini responses for deterministic tests

---

## Future Enhancements

- Flashcard system with spaced repetition (SM-2 algorithm)
- Real-time collaboration features
- Voice input/output for accessibility
- Learning analytics dashboard
- Mobile app (React Native)

---

## Contributing

1. Follow TypeScript strict mode
2. Use existing component patterns
3. Add logging for new operations
4. Update types.ts for new data structures
5. Write RLS policies for new tables
