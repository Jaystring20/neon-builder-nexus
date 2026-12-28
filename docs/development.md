# Development notes

- The Vite dev server cannot run the Vercel functions under `api/`. In development only, `vite.config.ts` forwards `/api/*` to the live site, so local pages show real data and form submissions are real.
- Admin sign-in links point to the live site. In development, use the "paste the link" field on the login screen to sign in locally.
- Use real data. Do not add sample or placeholder figures.
