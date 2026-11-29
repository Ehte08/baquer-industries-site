# Baquer Industries

Studio site for Baquer Industries. React 18 + Vite + TypeScript + Tailwind,
with a GSAP/Lenis scroll layer and a Three.js scene behind the page.

## Running it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build into dist/
npm run preview  # serve the production build locally
```

## Required configuration

The inquiry form needs one environment variable. **Without it the form cannot
send.** Copy `.env.example` to `.env` and fill it in:

```
VITE_WEB3FORMS_KEY=your-key-here
```

Get a free key at [web3forms.com](https://web3forms.com). You enter the inbox
you want inquiries delivered to, and they email you the key.

### Deploying

Add `VITE_WEB3FORMS_KEY` in Vercel under **Settings → Environment Variables**,
then **redeploy**. Vite inlines `VITE_` variables at build time, so saving the
variable without rebuilding changes nothing. This is worth stating plainly
because it has already caused one silent outage: the key was never set, Vite
removed the unreachable submit branch from the bundle, and every inquiry
quietly fell through to a mail draft instead of being delivered.

**After any deploy that touches the form, send a real test inquiry and confirm
it arrives.** The form is the only thing on this site that makes money.

## How it works

Everything is one page. A WebGL canvas is fixed behind the content and never
unmounts; the HTML scrolls above it. Both layers read the same scroll position
from a shared store, so they stay in step without talking to each other.

Start with `src/lib/scroll.ts` — it wires GSAP's ticker, Lenis and
ScrollTrigger into a single loop, and almost everything else depends on it.

| Path | What it is |
| --- | --- |
| `src/lib/scroll.ts` | The scroll engine. Read this first. |
| `src/lib/store.ts` | Shared state. Per-frame values bypass React deliberately. |
| `src/lib/workTimeline.ts` | Scroll maths shared by the work section's HTML and 3D. |
| `src/lib/utils.ts` | `cn()` and the WebGL capability probe. |
| `src/content/projects.ts` | All project and service copy. |
| `src/content/inquiry.ts` | The inquiry form's questions. |
| `src/components/InquiryForm.tsx` | The four-step inquiry flow. |
| `src/components/sections/` | The page sections, in order. |
| `src/three/` | Everything 3D. |

## Two things that will bite you

**`cn()` needs hand-maintained token lists.** `src/lib/utils.ts` configures
`tailwind-merge` with explicit arrays of this project's custom font sizes and
colours. If you add a token to `tailwind.config.js`, add it to those arrays
too. Otherwise `tailwind-merge` treats `text-display-lg` and `text-ink` as
conflicting `text-*` classes and silently drops one — wrong size or wrong
colour, with no error anywhere.

**Components that hold state must be mounted once.** Rendering two copies and
hiding one with CSS is fine for static markup, but stateful copies drift apart
and duplicate themselves to screen readers. Use `useMediaQuery` to pick one.

## Outstanding

- `src/content/inquiry.ts` — the budget bands are placeholders. Confirm them.
- `src/content/projects.ts` — `contact.linkedin` is still empty.
