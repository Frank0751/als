# UX audit: ui-ux-pro-max rules (30 Nov 2026)

The ui-ux-pro-max skill was used as a checklist only. Its design-system
generator (palettes, fonts, styles) was not used, because CLAUDE.md section 8
already fixes the palette, the Spectral and Public Sans pairing and the style
rules, and ALS chose the sea blue. Its search script needs Python, which is not
installed on this machine, so the rules were taken from the skill's
`references/quick-reference.md`.

## How it was checked
An in-browser script loaded 13 public pages at 360px and at 1366px and
measured:
- text contrast against the real background
- tap-target size, and the cursor on buttons
- body text size
- characters per line
- form labels and image alt text
- heading order
- touch-action
- horizontal overflow

The 404 and error screens were then checked by hand.

## Already passing
- No text below 4.5:1 contrast.
- No unlabelled inputs, no images without alt text, and no skipped heading levels.
- No horizontal scroll at 360px.
- One h1 per page.
- Focus moves to the main content on page change, and the skip link works.
- Reduced motion is respected.

## Fixed
| Rule | Problem | Fix |
|---|---|---|
| `cursor-pointer` | Buttons showed the arrow cursor (Tailwind 4 default) | Pointer on buttons, summaries, selects and radio/checkbox labels; not-allowed when disabled |
| `tap-delay` | `touch-action` was `auto` | `touch-action: manipulation` on `html` |
| `touch-target-size` | Footer links were 32px tall; "Blog" and breadcrumb links were narrow; the Request list button was 41px wide on phones; the legal pages' contact links were 19px tall | All are now at least 44 by 44px |
| `readable-font-size` | The footer intro and links were 14px | 16px |
| `line-length` | Privacy ran to 91 characters per line, Training to 81 | Running text capped at 60ch (about 70 to 75 characters); the long Academy paragraph narrowed |
| `viewport-units` | The shell used `min-h-screen` (100vh) | `min-h-dvh` |
| `toast-dismiss` | Closed toasts stayed in the page for 16 minutes | Removed 5 seconds after closing (Radix already closes them at 5 seconds) |
| `press-feedback` | Button links did not react to a press | A 1px press, switched off for reduced motion |
| `error-recovery`, `persistent-nav` | Unknown URLs showed the bare Next.js 404; the error screen used a 16px radius, a shadow and a badge, and lost the header and footer | A designed 404 inside the site shell, with useful links and WhatsApp; the error screen rebuilt in the brand style inside the site layout; the global error page moved to brand colours |
| (console) | React warned about an inline script on the 404 page | The text-size script now uses `next/script` with `beforeInteractive` |

## Left for M5
- **Inline validation (`inline-validation`, `error-placement`):** forms show the server's one error above the submit button. Field-level messages on blur would be better on the longer forms (Apply, request details).
- **Dark mode:** not in the brief. Skipped.
- **Low-end Android and throttled 3G:** test before launch (CLAUDE.md section 9).
