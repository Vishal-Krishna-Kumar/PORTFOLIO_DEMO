# vishal-krishna.me

Source for my portfolio site, **[www.vishal-krishna.me](https://www.vishal-krishna.me)**.

## What's on it

| Address | What it shows |
|---|---|
| [`/`](https://www.vishal-krishna.me) | The main one-page site: about, experience, projects and a short video reel |
| [`/#/blog`](https://www.vishal-krishna.me/#/blog) | Write-ups of my projects (11 posts), e.g. [Is your chunker cutting the answer in half?](https://www.vishal-krishna.me/#/blog/chunking-cuts-the-answer) |
| [`/#summary`](https://www.vishal-krishna.me/#summary) | A one-page summary for recruiters |
| [`/#/terminal`](https://www.vishal-krishna.me/#/terminal) | The original terminal-style interface, loaded only when asked for |

There is also a chat assistant that answers questions about my projects and experience (Gemini, called from a server-side function so the API key never reaches the browser), and a LeetCode stats panel whose data is cached for an hour.

Routing is hash-based, so every address works on a static host.

## Stack

React 19, TypeScript, Vite and Tailwind CSS 4 on the front end. The `api/` folder holds the serverless functions (`chatbot`, `ask`, `leetcode`) used in production; `server.js` is an Express server that serves the same endpoints for local development. Deployed on Vercel, with Sentry for error reporting.

## Run it locally

```bash
npm install
cp .env.example .env   # add your GEMINI_API_KEY to enable the chat assistant
npm run dev            # starts the API server and the Vite dev server together
```

`npm run build` type-checks and builds to `dist/`; `npm run lint` runs ESLint.

## Credits

The layout and visual direction follow [Taha Hassan's MIT-licensed portfolio](https://github.com/tahahssn/Portfolio). The code here is written separately; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Motion preview

The homepage leads with a seven-second, silent animation of the real Retrieval Lens SciFact and FiQA results, from separate MiniLM fine-tuning runs. The chart remains available as a WebP poster on mobile, with reduced motion, and when autoplay is unavailable. The clip stops when the card is out of view. The original blog, recruiter summary, terminal, and APIs are unchanged.

To regenerate the small MP4 and poster, run `python scripts/render_retrieval_preview.py` with Pillow, ffmpeg, and DejaVu fonts installed.
