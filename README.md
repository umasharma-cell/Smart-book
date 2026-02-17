# Smart Bookmark

A real-time bookmark manager that syncs across browser tabs. Save, organize, and access your bookmarks from anywhere.

## Features

- **Google Sign-In** — One-click authentication with your Google account
- **Add Bookmarks** — Save any URL with a custom title
- **Delete Bookmarks** — Remove bookmarks you no longer need
- **Private by Default** — Your bookmarks are only visible to you
- **Real-Time Sync** — Changes appear instantly across all open tabs

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS
- **Backend:** Supabase (PostgreSQL database, Auth, Realtime)
- **Deployment:** Vercel

## Live Demo

🔗 **[Live URL]** _(add your Vercel URL here after deployment)_

---

## Local Development Setup

### Prerequisites

- Node.js 18+ installed
- A Supabase account (free tier works)
- A Google Cloud Console account (for OAuth)

### 1. Clone and Install

```bash
git clone https://github.com/YOUR_USERNAME/smart-book.git
cd smart-book
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the schema from `supabase/schema.sql`:

```sql
-- Create bookmarks table
CREATE TABLE bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Index for performance
CREATE INDEX idx_bookmarks_user_id ON bookmarks(user_id);

-- Enable Row Level Security
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;

-- Users can only see their own bookmarks
CREATE POLICY "Users can view own bookmarks"
ON bookmarks FOR SELECT
USING (auth.uid() = user_id);

-- Users can only insert their own bookmarks
CREATE POLICY "Users can insert own bookmarks"
ON bookmarks FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can only delete their own bookmarks
CREATE POLICY "Users can delete own bookmarks"
ON bookmarks FOR DELETE
USING (auth.uid() = user_id);

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE bookmarks;
```

3. Go to **Database → Replication** and enable replication for `bookmarks` table
4. Copy your project URL and anon key from **Settings → API**

### 3. Set Up Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project (or use existing)
3. Go to **APIs & Services → Credentials**
4. Create an **OAuth 2.0 Client ID** (Web application)
5. Add authorized redirect URIs:
   - `http://localhost:3000/auth/callback` (local dev)
   - `https://YOUR_PROJECT.supabase.co/auth/v1/callback` (Supabase)
6. Copy the Client ID and Client Secret
7. In Supabase, go to **Authentication → Providers → Google**
8. Enable Google and paste your Client ID and Secret

### 4. Configure Environment Variables

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 5. Run the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Database Schema

### `bookmarks` Table

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key, auto-generated |
| `user_id` | UUID | Foreign key to auth.users |
| `title` | TEXT | Bookmark title |
| `url` | TEXT | Bookmark URL |
| `created_at` | TIMESTAMPTZ | Creation timestamp |

### Row Level Security (RLS)

All operations are protected by RLS policies:

- **SELECT:** Users can only read their own bookmarks
- **INSERT:** Users can only create bookmarks with their own user_id
- **DELETE:** Users can only delete their own bookmarks

This ensures complete data isolation between users at the database level.

---

## Real-Time Sync

The app uses Supabase Realtime to sync bookmarks across browser tabs:

1. When the bookmark page loads, it subscribes to Postgres changes on the `bookmarks` table
2. The subscription is filtered by `user_id` to only receive events for the current user
3. On `INSERT` events, the new bookmark is added to the local state
4. On `DELETE` events, the bookmark is removed from the local state
5. This happens automatically without page refresh

**How it works:**
```
Tab A adds bookmark → Database INSERT → Supabase broadcasts event → Tab B receives event → Tab B updates UI
```

The subscription is cleaned up when the component unmounts to prevent memory leaks.

---

## Deployment to Vercel

### 1. Push to GitHub

```bash
git push origin main
```

### 2. Import to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **Add New → Project**
3. Import your GitHub repository
4. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Click **Deploy**

### 3. Update OAuth Redirect URLs

After deployment, add your Vercel URL to:

**Google Cloud Console:**
- `https://your-app.vercel.app/auth/callback`

**Supabase Dashboard → Authentication → URL Configuration:**
- Site URL: `https://your-app.vercel.app`
- Redirect URLs: Add `https://your-app.vercel.app/auth/callback`

---

## Testing Checklist

- [ ] Can sign in with Google
- [ ] Can add a bookmark with title and URL
- [ ] Cannot add bookmark with empty title or URL
- [ ] Cannot add bookmark with invalid URL format
- [ ] Can delete a bookmark
- [ ] Bookmarks persist after page refresh
- [ ] Opening two tabs shows same bookmarks
- [ ] Adding bookmark in Tab A appears in Tab B (no refresh)
- [ ] Deleting bookmark in Tab B disappears from Tab A
- [ ] Cannot see another user's bookmarks
- [ ] Can sign out

---

## Problems I Faced and How I Solved Them

### 1. Next.js App Router + Supabase SSR Integration

**Problem:** Supabase auth with Next.js App Router requires careful handling of cookies between server and client components. Initial attempts caused session not persisting across page navigations.

**Solution:** Used `@supabase/ssr` package with separate client utilities:
- `lib/supabase/client.ts` for browser-side operations
- `lib/supabase/server.ts` for server components with cookie handling
- Added middleware to refresh sessions on each request

### 2. Realtime Events Causing Duplicate Entries

**Problem:** When adding a bookmark, it appeared twice in the list — once from the local state update and once from the realtime subscription.

**Solution:** Added deduplication check before adding to state:
```typescript
setBookmarks((prev) => {
  if (prev.some((b) => b.id === newBookmark.id)) {
    return prev;
  }
  return [newBookmark, ...prev];
});
```

### 3. RLS Policy Blocking Inserts

**Problem:** After enabling RLS, bookmark inserts were failing with "new row violates row-level security policy" error.

**Solution:** The INSERT policy needed `WITH CHECK` instead of `USING`, and the user_id had to match `auth.uid()`. Fixed by ensuring the client sends the correct user_id from the authenticated session.

### 4. Google OAuth Redirect Mismatch

**Problem:** OAuth login worked locally but failed on Vercel with "redirect_uri_mismatch" error.

**Solution:** Had to add all redirect URLs to both Google Cloud Console and Supabase:
- Local: `http://localhost:3000/auth/callback`
- Supabase callback: `https://PROJECT.supabase.co/auth/v1/callback`
- Production: `https://app.vercel.app/auth/callback`

### 5. URL Validation Edge Cases

**Problem:** Users could submit invalid URLs like "google.com" or just random text.

**Solution:** Implemented URL validation using the native `URL` constructor and checking for http/https protocol:
```typescript
const validateUrl = (urlString: string): boolean => {
  try {
    const parsed = new URL(urlString);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};
```

---

## Known Limitations

- **No bookmark editing** — Current version only supports add/delete, not edit
- **No folders or tags** — Bookmarks are a flat list
- **No search** — Would need to implement client-side filtering or database search
- **No favicon fetching** — URLs are displayed as text only

---

## Project Structure

```
smart-book/
├── app/
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Landing page
│   ├── login/page.tsx      # Google sign-in page
│   ├── app/page.tsx        # Main bookmarks page (protected)
│   └── auth/callback/      # OAuth callback handler
├── components/
│   ├── AddBookmarkForm.tsx # Form with validation
│   ├── BookmarkList.tsx    # Display bookmarks
│   ├── BookmarksContainer.tsx # State + realtime
│   └── SignOutButton.tsx   # Sign out action
├── lib/
│   ├── supabase/
│   │   ├── client.ts       # Browser Supabase client
│   │   └── server.ts       # Server Supabase client
│   └── types.ts            # TypeScript types
├── supabase/
│   └── schema.sql          # Database schema + RLS
└── middleware.ts           # Session refresh
```

---

## License

MIT
