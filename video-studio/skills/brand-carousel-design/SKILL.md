---
name: brand-carousel-design
description: "Plan and design polished, on-brand social carousels (LinkedIn, Instagram) as 1080x1350 PNGs and a PDF. Use when someone asks for a carousel, swipe post or social slide deck, or wants an existing carousel style applied to a new brand. Starts from the Hook, Story, Next Step framework, then gives every slide a visual chosen from what it says (diagram, comparison, steps, icon grid, real screenshot or photo), in a brand file's colours and font, with a linter that checks the framework."
---

# Brand carousel design

Two jobs in one order: **plan the post with the framework, then design each slide around a visual that shows its point.** The look carries to any brand by changing one small brand file.

Needs Node with Playwright and its Chromium. Fonts load from Google Fonts; offline, set `brand.font` to an installed font.

## Workflow

1. **Brief (framework first).** Read `references/framework.md`. Fill `brief` in `content.json`: reader, the belief they hold (the myth), hook type and formula, proof, next step. Ask the user for anything you do not have. Never invent a number, client, result, testimonial, logo or photo.
2. **Story map.** Lay out the slides as Hook, Story, Next Step: slide 1 hook; 2 to 3 the situation the reader recognises (the myth); then the turn (tag it `"beat":"turn"`, never skip it); then 4 to 5 simple diagrams and the practical points, one per slide; last slide one next step. Tag key slides with `beat`: `hook`, `myth`, `turn`, `next-step`.
3. **Visual brief, slide by slide.** Before writing copy, decide what each point looks like (table below). Write the visual into the slide. A value slide without a visual is a failed slide.
4. **Brand file.** Copy `examples/brand.example.json` (dark) or `examples/brand.light.example.json` to `brand.json` and fill it for the brand.
5. **Lint.** `node scripts/check_carousel.js content.json`. Fix every ERROR. Decide on each WARN.
6. **Render.** `node scripts/render_carousel.js brand.json content.json out/` makes `slide-01.png` onward and `carousel.pdf`. For a mixed light and dark set, pass the twin brand as a fourth argument (`... out/ other-brand.json`) and mark its slides `"tone":"alt"` in `content.json`; counters and progress stay correct because it is one render.
7. **Look at every slide** at phone size and run the feel check below. Fix, re-render. Show the user the draft and get approval before anything is published or scheduled.

## What each idea looks like (context-based visuals)

Choose the visual from the idea in the slide, not from what is easy.

| The slide says | Visual (`visual.type`) |
| --- | --- |
| Myth vs truth, before vs after, us vs them | `compare` (add `"neutral":true` for two equal options, such as two plot sizes) |
| A process or loop with 3 to 4 stages | `flow` |
| A sequence of actions over time | `steps` |
| 4 or 6 things that belong together (sources, tools, audiences) | `grid` |
| One real number | `stat` (needs `source`) |
| Real figures to compare | `bars` (needs `source`) |
| A topic with no data (an idea, a mindset) | `hero`: one big icon plus 2 to 4 orbit icons that name the topic's context |
| Something that exists on a screen | `device`, a real screenshot in a browser or phone frame |
| A real place, person, product or event | `photo`, a real photo with a tag |
| Something a real person said | `quote` (needs a named, consenting source in `by`) |
| The pivot of the story | `statement` slide, big typography with the key phrase in the accent |

Context rules:
- Pick icons that name the topic's own world (a baker's post uses the calendar, heart and message icons for orders, loyalty and replies, not a generic star). Icons live in `scripts/icons.js`; if the topic needs one that is missing, add it in the same style (24px grid, 2px round strokes) or use a real photo instead.
- A real screenshot, photo or number the post refers to always beats an icon. Credit anyone you respond to by name; never copy their post.
- Never use stock photos, AI-generated people or emoji as imagery. People shown must be the real people, with consent.
- One image style on every slide: the same icon tiles, the same cards, one accent.

## Slide types

| Type | Fields |
| --- | --- |
| `hook` | `before`, `selected`, `after`, `tag`, `visual`, optional `bgImage`. Headline of 12 words or fewer; the key phrase sits in a design-tool selection box with corner handles and a name tag; ends with an accent full stop; one image. |
| `statement` | `before`, `accent`, `after`. The myth or the turn as big typography, optional `visual`. |
| `value` | `n`, `heading`, `accent`, `body` (20 words max), `visual`. One point, a little text, a lot of visual. |
| `cards` | `heading`, `items:[{icon,label,value}]`. A checklist or recap. |
| `proof` | `heading`, `image`, `label`. Shows a real flyer, screenshot or document as a large readable card (default). `frame:"phone"` or `"browser"` shrinks it into a device frame. |
| `cta` | `question`, `button`, and `photo` (the real person) or a `visual`. One action. |

## The feel (check every carousel)

- **One focal point per slide.** Squint: you should see one shape first, then the headline, then the rest.
- **Hierarchy by size and weight, not by many colours.** Headline 84 to 120px, body 35px or more, never below 30px. Only one accent colour.
- **Rhythm.** Hook is loud, value slides are calmer, the turn is loud again, the CTA is simple. Do not make every slide the same density.
- **Space.** 70px safe margin on all sides; nothing touches the top and bottom strips. Empty space is fine when it is deliberate.
- **Depth, not decoration.** The glow, dot grid, grain, soft shadows and the frosted cards give depth. Nothing is decorative without meaning.
- **Consistency.** Same icon stroke, same card radius (about 22 to 36px), same strips on every slide, counter always correct.
- **Swipe test.** View the slides in sequence at phone size. Each must make the reader want the next. If a slide can be skipped, cut it.
- **Text test.** If a slide needs more than two short sentences, split it.

## The visual system

- **Ground:** deep and dark (or a tinted off-white in light mode), never flat: a soft glow in one corner, a faint dot grid, fine grain.
- **Strips on every slide:** top has the small logo left and a pill counter `3/10` right; bottom has the name and title left and a swipe pill right (the last slide shows the handle instead).
- **Shape:** rounded corners and pill buttons throughout. Two fonts at most: a heavy display weight for hooks, 600 for headings, a mono face for the counter only.
- **Progress row** on value slides, current position filled in the accent.

## Applying to another brand

Wide fonts need smaller headlines: set `hookSize` (default 120) and `statementSize` (default 112) in `brand.json`; a wide face such as Montserrat works at about 108 and 100. Check that no hook wraps past 4 lines. Pale grounds need a darker accent for text: set `accentText` (for example the logo's own bronze) for accent words, numbers and small marks, and keep `accent` for buttons, chips and bars. Make a light and a dark brand file for the same client and render the same `content.json` for each; or mix them in one carousel with `"tone":"alt"` (dark for the myth, the turn, the deadline and the real flyer; light for data, steps and the call to action). Only `brand.json` changes: `ground`, `glow`, `accent`, `accentInk`, `ink`, `muted`, `line`, `font`, `logo`, `name`, `title`, `handle`, `mode`. Pick the ground as a deep shade of the brand's main colour, the glow as a lighter shade of the same hue, and one accent that contrasts with it (check text on the accent is readable). For a light brand set `"mode":"light"` with a tinted off-white ground and a dark ink. Put the logo file next to `brand.json` and set `logo`. Do not carry over another brand's voice, photos or claims.

## Money, property and sensitive details

- Show prices, fees and dates only from a current official price list or flyer the client supplies, with the source on the slide data. Derived figures (a difference between two listed prices) are fine when the arithmetic is shown to the client for approval.
- Never put bank account numbers, phone numbers or payment instructions on a slide unless the client explicitly asks, and never invent title documents, returns, guarantees or scarcity claims. Say what the official material says and no more.
- Use the client's own real flyers, site photos and logo. Real customers or testimonials only with consent.
- Urgency (a price or deposit that changes on a date) is allowed only when it is real and the client confirmed it. State exactly what changes and the exact date, from the client's own words. Never invent scarcity, countdowns or "only a few left".
- Draft first, client approves, then publish.

## Final check before delivering (score 1 to 5, fix anything below 4)

1. Accuracy: every claim true and backed up; no invented results.
2. Respectful: nobody identifiable without consent; no group blamed.
3. Hook strength: a reason to stay in three seconds.
4. Next step: one real action that exists today.
5. Lint clean, every PNG 1080 x 1350, no em-dashes, one accent colour.
