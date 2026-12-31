# Contributing to Tingy

Thanks for helping. Small fixes are as welcome as big ones.

## Report a bug or suggest an idea

[Open an issue](https://github.com/avinashh10x/tingy/issues/new/choose). For a bug, say which format and roughly what file size you used. Don't attach private photos.

## Change the code

1. Fork the repository and clone your fork.
2. Run `npm install`, then `npm run dev`. You need Node.js 22.18 or newer.
3. Create a branch and make your change.
4. Run `npm test`, `npm run typecheck` and `npm run lint`.
5. Open a pull request that says what changed and why.

For a large change, open an issue first so we can agree on the approach.

Images up to 4 MB work without any setup. To test larger ones, copy `.env.example` to `.env.local` and add a Vercel Blob token.

## Where things are

| Path | What it does |
| --- | --- |
| `lib/server` | Checks, resizes and compresses images |
| `app/api` | Receives uploads and sends results back |
| `hooks/useImageCompression.ts` | Runs the queue in the browser |
| `components/workspace` | The tool itself |
| `tests` | Server tests |

By contributing, you agree that your work is released under the [MIT License](LICENSE).
