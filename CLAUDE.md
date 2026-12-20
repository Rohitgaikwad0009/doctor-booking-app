# Clinic Booking App

Patients book slots from a phone. Staff see today's queue.

**Stack:** Next.js, Supabase, deployed on Vercel.

## How we work
- Before any feature, show me a plan and wait for my yes. Do not build until I say yes.
- When you make a technical choice, give me the trade-off in one line before you commit to it.

## Booking
- Two people must never get the same slot.
- Enforce this in the database, not in the screen. A check in the UI or app code does not count as enforcement.

## Screens
- Mobile first.
- Buttons must be big enough to tap easily, and text must be readable.

## Secrets
- No passwords, keys or API secrets in the code. Everything goes in `.env`.
- Never commit `.env` to git.
