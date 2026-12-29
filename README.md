# Vitalis

A to-do list web app with user accounts. People can sign up, create lists, add items, and keep everything on the server so the same lists appear on another browser or device.

## What was built

- Email and password sign-up, login, logout, and session persistence
- Protected list data: signed-out visitors are sent to the login page
- Create, rename, and delete lists (delete asks for confirmation)
- Add, edit, complete, and delete items
- Open-item counts on each list
- Row Level Security so one user cannot read or change another user's data
- Stretch goals: due dates with overdue highlighting, drag-and-drop reorder, All/Open/Done filters, clear completed, password reset by email, list sharing, automated tests, keyboard/screen-reader labels, and dark mode

Google and GitHub sign-in were left out on purpose.

## Stack and hosting

- Next.js App Router on Vercel (HTTPS)
- Supabase Auth and Postgres
- Secrets live in environment variables, not in the repository

Live URL: [https://vitalis-snowy.vercel.app](https://vitalis-snowy.vercel.app)

## Run locally

1. Install Node.js 24 or later.
2. Copy the example env file and fill in the Supabase project URL, publishable key, and site URL:

```bash
cp .env.example .env.local
```

3. In the Supabase SQL editor, run `supabase/migrations/20261229112700_todo_lists_items_sharing.sql`.

4. Install dependencies and start the app:

```bash
npm install
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000).

Optional:

```bash
npm test
npm run lint
npm run build
```

In the Supabase dashboard, set the Auth Site URL to `https://vitalis-snowy.vercel.app` for the hosted app, or `http://localhost:3000` for local work. Add these redirect URLs:

- `http://localhost:3000/auth/callback`
- `https://vitalis-snowy.vercel.app/auth/callback`

The migration auto-confirms new sign-ups so a first-time user can start immediately.

## Test account

- Email: `paperlist.user1@mailinator.com`
- Password: `Paperlist123!`

This account has a list named **Weekend errands** with a mix of done and open items.

A second account, `paperlist.judge@mailinator.com` / `JudgePass123!`, can be used to check list sharing.

## Known issues

- Password reset emails use Supabase's built-in mailer, which is rate-limited.
- Sharing only works with an email that already has an account.
- New sign-ups are auto-confirmed in the database so a first-time user can start immediately. Hosted Supabase otherwise requires email confirmation.
- Password-reset emails need the Supabase Auth Site URL and redirect URLs to include the Vercel domain. Login, lists, and item changes work on the live site without that.
