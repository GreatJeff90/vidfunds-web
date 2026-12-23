# VidFunds (`vidfunds-web`)

Create Videos. Earn Money. VidFunds is a mobile-first video creator task, verification, and rewards platform built with Next.js App Router, Supabase, and Tailwind CSS.

## Core Concepts

- **Reward currency:** VidFunds Points (**VFP**) with a platform reference value of **1 VFP = ₦50** (NGN).
- **Supported platforms:** TikTok, Instagram, YouTube, Facebook, and X (formerly Twitter).
- **Earning tracks:**
  - **Video tasks:** Original reaction and topic-based campaigns (default 2-hour server-timed reservation).
  - **Evidence tasks:** Separate impersonation investigation and screen-recording assignments (default 1-hour server-timed reservation).
- **Privacy rule:** Member IDs (`VF-...`) are private to the account owner and authorized staff and must not be exposed on public surfaces.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Cache Components)
- **Styling:** Tailwind CSS (dark purple/zinc workspace theme)
- **Auth & Database:** Supabase (Auth, PostgreSQL, Row-Level Security)
- **Icons:** `lucide-react`

## Project Structure

- `src/app/dashboard/page.tsx` — Main creator overview, VFP cards, checklist, and gating banners
- `src/app/dashboard/verify-whatsapp/` — Post-signup WhatsApp verification flow and API route (`src/app/api/verification/whatsapp/route.ts`)
- `src/app/dashboard/profile/` — Creator profile and private Member ID shell
- `src/app/dashboard/socials/` — Five-platform verification shell
- `src/app/dashboard/notifications/` — In-app notification center shell
- `src/app/dashboard/tasks/` — Video task marketplace shell
- `src/app/dashboard/active-tasks/` — Active reservations and countdown shell
- `src/app/dashboard/evidence-tasks/` — 1-hour impersonation evidence task shell
- `src/app/dashboard/report-impersonation/` — Impersonation complaint intake shell
- `src/app/dashboard/rewards/` — VFP balances and ledger history shell
- `src/app/dashboard/redeem/` — VFP redemption and FX summary shell
- `src/app/dashboard/settings/` — Account preferences and security shell

## Environment Variables

Create a `.env.local` file with your Supabase credentials and official WhatsApp contact:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_VIDFUNDS_WHATSAPP_NUMBER=+234XXXXXXXXXX