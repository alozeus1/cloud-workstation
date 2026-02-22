# RUNBOOK — Cloud Engineering Workstation

> Production-grade Next.js frontend for the Cloud Engineering Workstation AWS learning sandbox platform.
> Stack: Next.js 15 (App Router) · TypeScript · Tailwind CSS · Framer Motion · Mock API layer

---

## Table of Contents

1. [Quick Start](#1-quick-start)
2. [Screen → Route Mapping](#2-screen--route-mapping)
3. [Design Tokens & Styles](#3-design-tokens--styles)
4. [Skeleton Loaders](#4-skeleton-loaders)
5. [Swapping Mock API → Real Backend](#5-swapping-mock-api--real-backend)
6. [Authentication & SSO](#6-authentication--sso)
7. [Realtime Plug-in Points](#7-realtime-plug-in-points)
8. [Component Library](#8-component-library)
9. [Error States](#9-error-states)
10. [Admin Role-Gating](#10-admin-role-gating)
11. [Environment Variables](#11-environment-variables)
12. [Deployment Notes](#12-deployment-notes)

---

## 1. Quick Start

```bash
# Install dependencies
npm install

# Run dev server (http://localhost:3000)
npm run dev

# Type-check only
npx tsc --noEmit

# Production build
npm run build
npm start
```

The app auto-redirects `/` → `/login`. From there, the "Sign in with AWS SSO" button simulates login and redirects to `/dashboard`.

---

## 2. Screen → Route Mapping

| Stitch Screen Folder | Next.js Route | File |
|---|---|---|
| `secure_aws_sso_login` | `/login` | `src/app/login/page.tsx` |
| `student_learning_dashboard` | `/dashboard` | `src/app/dashboard/page.tsx` |
| `interactive_lab_module_view` | `/labs` → `/labs/[labId]` | `src/app/labs/page.tsx`, `src/app/labs/[labId]/page.tsx` |
| `active_sandbox_management` | `/sandbox` | `src/app/sandbox/page.tsx` |
| `interactive_cloud_skill_tree_roadmap` | `/progress` | `src/app/progress/page.tsx` |
| `student_achievement_&_badges_profile` | `/achievements` | `src/app/achievements/page.tsx` |
| `sandbox_session_history_&_logs` | `/history` | `src/app/history/page.tsx` |
| `aws_cli_&_technical_documentation_library` | `/docs` | `src/app/docs/page.tsx` |
| `instructor_admin_overview` | `/admin` | `src/app/admin/page.tsx` |
| `lab_validation_auto-grader_ui` | Merged into `/labs/[labId]` | `src/app/labs/[labId]/page.tsx` (validation panel) |
| `platform_error_states_&_alerts` | Shared components | `src/components/shared/ErrorStates.tsx` |
| `lab_support_&_instructor_assistance` | `/support` | `src/app/support/page.tsx` |

**Note:** All authenticated routes (`/dashboard`, `/sandbox`, etc.) are wrapped by `AppShell` in their page files. There is no Next.js route group or `layout.tsx` enforcing auth yet — see [§6 Authentication](#6-authentication--sso).

---

## 3. Design Tokens & Styles

### Colors

Defined in **`tailwind.config.ts`** and mirrored as CSS variables in **`src/app/globals.css`**:

| Token | Hex | Usage |
|---|---|---|
| `primary` | `#137fec` | CTAs, active states, accent |
| `bg-dark` | `#101922` | Page background |
| `bg-panel` | `#161f2b` | Cards, sidebar, modals |
| `bg-card` | `#1a2535` | Nested cards, table rows |

To update the primary brand color, change **both**:
```ts
// tailwind.config.ts
colors: {
  primary: "#137fec",   // ← change here
  ...
}
```
```css
/* src/app/globals.css */
:root {
  --primary: #137fec;   /* ← and here */
}
```

### Typography

| Use case | Class | Font |
|---|---|---|
| Body / UI | (default) | Inter (Google Fonts) |
| Code / terminal | `.terminal` | JetBrains Mono |
| Icons | `material-symbols-outlined` | Material Symbols Outlined |

Fonts are loaded in `globals.css` via `@import url(...)`. To swap fonts, replace the `@import` URLs and update the `font-family` declarations in `globals.css`.

### Key CSS Classes

| Class | Purpose |
|---|---|
| `.cloud-grid` | Radial dot background pattern (login, full-page backgrounds) |
| `.glow-effect` | Blue ambient box-shadow glow on cards |
| `.glass-card` | Frosted glass effect (backdrop-blur + semi-transparent bg) |
| `.skeleton` | Animated shimmer base class |
| `.terminal` | Monospace font for code/log output |

---

## 4. Skeleton Loaders

All skeleton components live in **`src/components/ui/Skeleton.tsx`**.

### Available Skeleton Components

| Component | Usage |
|---|---|
| `<DashboardWidgetSkeleton />` | Dashboard stat cards |
| `<LabsListSkeleton count={5} />` | Labs list on `/labs` and `/dashboard` |
| `<LogSkeleton lines={8} />` | Provisioning log on `/sandbox` |
| `<ProgressRingSkeleton />` | Progress ring on `/dashboard` |
| `<TableSkeleton rows={5} cols={6} />` | History table, admin student table |
| `<BadgeGridSkeleton count={8} />` | Achievements grid |
| `<AnnouncementSkeleton count={3} />` | Announcements list |
| `<KPICardSkeleton count={4} />` | Admin KPI cards |
| `<TicketListSkeleton count={4} />` | Support ticket list |

### Adding a New Skeleton

```tsx
// Pattern used in every page:
const [loading, setLoading] = useState(true);
useEffect(() => {
  const t = setTimeout(() => setLoading(false), 1200); // ms delay
  return () => clearTimeout(t);
}, []);

// In JSX:
{loading ? <LabsListSkeleton count={5} /> : <ActualContent />}
```

When the real API is wired up, replace the `setTimeout` with your data-fetching state — the skeleton renders while `loading` (or SWR `isLoading`) is true.

---

## 5. Swapping Mock API → Real Backend

### Step 1 — Configure the base URL

```bash
# .env.local
NEXT_PUBLIC_API_URL=https://api.your-platform.com
```

### Step 2 — Replace mock fixtures with real fetches

The typed API client is at **`src/lib/api/client.ts`**. Each function currently returns mock data with a `setTimeout` delay. Replace the body with the real `request()` call:

```ts
// BEFORE (mock):
export const modulesApi = {
  list: async (): Promise<Lab[]> => {
    await delay(800);
    return mockLabs;
  },
  // ...
};

// AFTER (real):
export const modulesApi = {
  list: async (): Promise<Lab[]> => {
    const res = await request<Lab[]>("/modules");
    return res.data;
  },
  // ...
};
```

The `request()` helper at the top of `client.ts` handles:
- Prepending `NEXT_PUBLIC_API_URL`
- Attaching the Bearer token from `localStorage` (see `getToken()`)
- Throwing `ApiError` on non-2xx responses

### Step 3 — Replace mock fixtures in pages

Search for `import { mock` in `src/app/` to find every page that imports from `src/lib/mock/fixtures.ts`. Replace with `useEffect` + API calls or SWR.

```bash
# Find all mock fixture imports
grep -r "from.*mock/fixtures" src/app/
```

### Step 4 — Replace `useProvisioningSimulator`

In **`src/app/sandbox/page.tsx`**, the provisioning log uses:
```ts
const { messages } = useProvisioningSimulator();
```
Replace with `useRealtime()` once your WebSocket/SSE endpoint is ready (see §7).

---

## 6. Authentication & SSO

### Current State (Mock)

`/app/login/page.tsx` has a stubbed SAML redirect:
```ts
const handleSSOLogin = () => {
  setLoading(true);
  // RUNBOOK: Replace with actual SAML redirect:
  // window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/auth/saml/initiate`;
  setTimeout(() => router.push("/dashboard"), 1500);
};
```

### To Wire Up Real SSO

1. **Uncomment the `window.location.href` redirect** to your IdP-initiated SAML URL.
2. **Add a callback route** at `/app/auth/callback/page.tsx` that:
   - Reads the SAML assertion or JWT from the URL/cookie
   - Calls your token exchange endpoint
   - Stores the token: `localStorage.setItem("token", jwt)`
   - Redirects to `/dashboard`
3. **Add route protection** — create `src/middleware.ts`:
   ```ts
   import { NextResponse } from "next/server";
   import type { NextRequest } from "next/server";

   const PUBLIC_ROUTES = ["/login", "/auth/callback"];

   export function middleware(req: NextRequest) {
     const token = req.cookies.get("session")?.value;
     const isPublic = PUBLIC_ROUTES.some(r => req.nextUrl.pathname.startsWith(r));
     if (!token && !isPublic) {
       return NextResponse.redirect(new URL("/login", req.url));
     }
     return NextResponse.next();
   }

   export const config = { matcher: ["/((?!_next|favicon).*)"] };
   ```
4. **Replace `mockUser`** in `AppShell.tsx` and `SidebarNav.tsx` with a real `useSession()` hook or server-side auth context.

### Role-Based Access

`mockUser.role` is `"student"` by default. Change to `"admin"` to see the Admin nav item and `/admin` page. The real implementation should decode the role from the JWT claims.

---

## 7. Realtime Plug-in Points

The realtime hook is at **`src/hooks/useRealtime.ts`**.

### Current State (Mock Simulator)

`useProvisioningSimulator()` fires staged `STATUS_UPDATE` messages every ~1.5s to simulate a provisioning flow in development.

### To Connect a Real WebSocket / SSE

Set the env variable:
```bash
NEXT_PUBLIC_WS_URL=wss://api.your-platform.com/ws/session/{sessionId}
```

The `useRealtime(sessionId)` hook will automatically connect to the WebSocket URL when `NEXT_PUBLIC_WS_URL` is defined. Message types match the existing handler:

```ts
type RealtimeMessage =
  | { type: "STATUS_UPDATE"; payload: { status: string; message: string } }
  | { type: "VALIDATION_DONE"; payload: { results: ValidatorResult[] } }
  | { type: "TTL_WARNING"; payload: { minutesLeft: number } }
  | { type: "SESSION_EXPIRED"; payload: Record<string, never> }
  | { type: "ERROR"; payload: { code: string; message: string } };
```

### Usage in Pages

```tsx
// src/app/sandbox/page.tsx
const { messages, status } = useRealtime(session.id);
```

### SSE Alternative

If using Server-Sent Events instead of WebSocket, replace the `new WebSocket()` call in `useRealtime.ts` with `new EventSource(url)` and map `event.data` to the same message type union.

---

## 8. Component Library

All UI primitives are in **`src/components/ui/`**:

### `<Button>`

```tsx
import { Button } from "@/components/ui/Button";

<Button variant="primary" size="lg" icon="rocket_launch" loading={submitting}>
  Launch Sandbox
</Button>
```

| Prop | Type | Default | Values |
|---|---|---|---|
| `variant` | `Variant` | `"primary"` | `primary` · `secondary` · `danger` · `ghost` · `outline` |
| `size` | `Size` | `"md"` | `sm` · `md` · `lg` |
| `loading` | `boolean` | `false` | Shows spinner, disables button |
| `icon` | `string` | — | Material Symbol name (prefix) |
| `iconEnd` | `string` | — | Material Symbol name (suffix) |

### `<Badge>` / `<StatusBadge>`

```tsx
import { Badge, StatusBadge } from "@/components/ui/Badge";

<Badge variant="success">Active</Badge>
<StatusBadge status="running" />  // auto-maps status → variant + label
```

### `<Card>` / `<CardHeader>`

```tsx
import { Card, CardHeader } from "@/components/ui/Card";

<Card>
  <CardHeader title="Lab Progress" icon="school" action={<Button size="sm">View All</Button>} />
  {/* content */}
</Card>
```

### `useToast()`

```tsx
import { useToast } from "@/components/ui/Toast";

const { toast } = useToast();
toast({ title: "Session started", description: "Your sandbox is provisioning.", variant: "success" });
```

Variants: `success` · `error` · `warning` · `info`

---

## 9. Error States

Full-page and inline error states in **`src/components/shared/ErrorStates.tsx`**:

| Component | Trigger |
|---|---|
| `<ProvisionFailedState errorCode="TF_EXIT_1" onRetry={fn} />` | Terraform non-zero exit |
| `<SessionExpiredState onClose={fn} />` | TTL reached / session_expired WS event |
| `<BudgetExceededState used={48.20} limit={50} />` | Cost guard breach |
| `<PermissionDeniedState requiredRole="admin" />` | Unauthorized route access |
| `<NoLabsState />` | Empty labs list (new cohort) |

---

## 10. Admin Role-Gating

The `/admin` route and sidebar nav item are guarded by `user.role === "admin"` checks:

```tsx
// src/components/layout/SidebarNav.tsx
{user.role === "admin" && (
  <NavItem href="/admin" icon="admin_panel_settings" label="Admin" />
)}
```

```tsx
// src/app/admin/page.tsx  (top of component)
if (user.role !== "admin") {
  return <PermissionDeniedState requiredRole="admin" />;
}
```

The "kill switch" modal (`terminateAll`) in the admin page requires an additional confirmation input — this is a UI guard only. Wire the confirm action to `adminApi.terminateAll()` in `client.ts`.

---

## 11. Environment Variables

Create **`.env.local`** at the project root (never commit this file). Copy from `.env.example`:

```bash
cp .env.example .env.local
```

```bash
# ── Auth Mode ────────────────────────────────────────────────────────────────
# "mock"  → All pages use mock data. No backend needed. Use for preview/dev.
# "saml"  → Full SSO. Requires NEXT_PUBLIC_API_URL.
NEXT_PUBLIC_AUTH_MODE=mock

# ── API (only needed when AUTH_MODE=saml) ────────────────────────────────────
NEXT_PUBLIC_API_URL=https://api.your-platform.com
NEXT_PUBLIC_WS_URL=wss://ws.your-platform.com

# ── App metadata ─────────────────────────────────────────────────────────────
NEXT_PUBLIC_APP_VERSION=0.1.0
```

Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser bundle. Keep backend credentials in the backend service only — the frontend never holds AWS credentials.

---

## 12. Vercel Deployment

### Auth Mode

The frontend has two auth modes controlled by `NEXT_PUBLIC_AUTH_MODE`:

| Mode | Behavior |
|---|---|
| `mock` | All pages render with mock data. No backend required. Default for preview. |
| `saml` | Full SAML SSO via backend. Requires `NEXT_PUBLIC_API_URL`. |

**For a clean Vercel preview: use `mock` mode** (already the default in `vercel.json`).

---

### Required Environment Variables

Set these in the Vercel dashboard under **Project → Settings → Environment Variables**:

| Variable | Required | Value for Preview |
|---|---|---|
| `NEXT_PUBLIC_AUTH_MODE` | Yes | `mock` |
| `NEXT_PUBLIC_APP_VERSION` | No | `0.1.0` |
| `NEXT_PUBLIC_API_URL` | Only when `saml` | `https://api.your-platform.com` |
| `NEXT_PUBLIC_WS_URL` | Only when `saml` | `wss://ws.your-platform.com` |

---

### Deploy via Vercel CLI

```bash
# 1. Install Vercel CLI (if not installed)
npm i -g vercel

# 2. From the project root:
cd cloud-engineering-workstation

# 3. Link to Vercel project (first time only)
vercel link

# 4. Preview deploy
vercel

# 5. Production deploy
vercel --prod
```

**First deploy** will prompt you to:
- Select or create a Vercel project
- Confirm the project root and framework (Next.js auto-detected)
- Set environment variables

---

### Deploy via Git Integration (Recommended for ongoing)

1. Push the `cloud-engineering-workstation/` folder to a GitHub repo
2. Import at [vercel.com/new](https://vercel.com/new)
3. Set **Root Directory** = `cloud-engineering-workstation` (if monorepo)
4. Add env vars in the Vercel dashboard
5. Every push to `main` auto-deploys; PRs get preview URLs

---

### URLs to Test After Deploy

Once deployed, verify these routes work:

| URL | Expected |
|---|---|
| `/health` | `{"status":"ok","authMode":"mock",...}` |
| `/login` | Login page with "Preview Mode — Mock Data" badge |
| `/login` → click "Sign in as Student" | Redirects to `/dashboard` |
| `/login` → click "Quick Admin Access" | Redirects to `/admin` |
| `/dashboard` | Dashboard with skeleton loaders then mock data |
| `/labs` | Labs list with 5 mock labs |
| `/labs/lab-001` | Lab detail with step accordion |
| `/sandbox` | Sandbox page with session timer |
| `/progress` | Progress rings and XP bar |
| `/achievements` | Badge grid |
| `/history` | Session history table |
| `/support` | Ticket list + chat |
| `/docs` | Documentation viewer |
| `/admin` | Admin overview (accessible via admin login) |

**Developer Mode (role switching):**
1. Go to `/login`
2. Click the logo **5 times** quickly
3. A role toggle appears — choose Student or Admin
4. Click "Sign in" to switch roles without redeploying

---

### Docker / Self-Hosted

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
```

Add `output: "standalone"` to `next.config.ts` for the Docker build.

### Static Export (Not Recommended)

This app uses dynamic routes (`/labs/[labId]`) and client-side data fetching — a full static export is not suitable. Use the default Node.js server output.

---

## Project Structure Reference

```
src/
├── app/                        # Next.js App Router pages
│   ├── layout.tsx              # Root layout (ToastProvider, global CSS)
│   ├── page.tsx                # Redirect → /login
│   ├── login/page.tsx          # SSO login
│   ├── dashboard/page.tsx      # Student dashboard
│   ├── labs/
│   │   ├── page.tsx            # Labs listing
│   │   └── [labId]/page.tsx    # Lab detail + validator UI
│   ├── sandbox/page.tsx        # Active sandbox management
│   ├── progress/page.tsx       # Skill tree / XP progress
│   ├── achievements/page.tsx   # Badges & achievements
│   ├── history/page.tsx        # Session history & logs
│   ├── docs/page.tsx           # AWS CLI & documentation
│   ├── support/page.tsx        # Lab support tickets
│   └── admin/page.tsx          # Instructor admin overview
├── components/
│   ├── ui/                     # Primitive components
│   │   ├── Badge.tsx           # Badge, StatusBadge
│   │   ├── Button.tsx          # Button (multi-variant)
│   │   ├── Card.tsx            # Card, CardHeader
│   │   ├── Skeleton.tsx        # All skeleton loader variants
│   │   └── Toast.tsx           # Toast system + useToast hook
│   ├── layout/                 # Chrome / navigation
│   │   ├── AppShell.tsx        # Authenticated layout wrapper
│   │   ├── SidebarNav.tsx      # Left sidebar navigation
│   │   └── TopNav.tsx          # Top navigation bar
│   ├── shared/                 # Cross-cutting components
│   │   ├── ErrorStates.tsx     # All error/empty state screens
│   │   └── PageTransition.tsx  # Framer Motion page + stagger transitions
│   └── sandbox/
│       └── SessionTimer.tsx    # Countdown timer with critical state
├── hooks/
│   └── useRealtime.ts          # WebSocket/SSE hook + mock simulator
├── lib/
│   ├── api/
│   │   ├── client.ts           # Typed API client (swap mock → real here)
│   │   └── types.ts            # All TypeScript interfaces and union types
│   ├── mock/
│   │   └── fixtures.ts         # All mock data (remove when real API is live)
│   └── utils.ts                # cn(), formatters, color helpers
└── app/globals.css             # Design tokens, shimmer keyframes, fonts
```

---

*Last updated: 2026-02-21 · Cloud Engineering Platform v0.1.0 MVP*
