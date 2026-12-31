# Tingy

**A free, open source image compressor for websites.** Drop in up to 100 images, make them smaller together, and compare each one with its original.

[Try it](https://tingy.byavi.in/) · [Run it yourself](#run-it-yourself) · [Contribute](CONTRIBUTING.md)

[![Stars](https://img.shields.io/github/stars/avinashh10x/tingy)](https://github.com/avinashh10x/tingy/stargazers)
[![License: MIT](https://img.shields.io/github/license/avinashh10x/tingy)](LICENSE)
[![Issues](https://img.shields.io/github/issues/avinashh10x/tingy)](https://github.com/avinashh10x/tingy/issues)

![Tingy compressing seven photos from 9.54 MB to 697 KB](docs/demo.webp)

[Download the video with sound](docs/demo.mp4?raw=true) (18 seconds, 0.8 MB)

## The same photo, 99% smaller

![A photo of a sneaker before and after. Before: 10.7 MB. After: 147 KB.](docs/compare.webp)

Measured with Tingy: WebP, quality 82, resized to 1600 px wide. Much of the saving on camera photos comes from resizing.

| Image | Before | After | Smaller by |
| --- | --- | --- | --- |
| Product photo | 10.67 MB | 147 KB | 99% |
| Website banner | 2.05 MB | 133 KB | 94% |
| Restaurant menu | 8.77 MB | 115 KB | 99% |

## What it looks like

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/app-dark.webp">
  <img src="docs/app.webp" alt="Tingy with seven compressed photos, a before and after slider, and the settings on the right">
</picture>

Every image you compress stays in your own browser for 7 days, so you can come back for it.

![The History page with seven compressed images, each with its size before and after](docs/history.webp)

## Features

- **Big batches.** 100 images at a time, 20 MB each. Download the finished ones while the rest run.
- **Auto quality.** Tingy tests each image and keeps the smallest file that still looks the same.
- **Exact limits.** Type 100 KB and Tingy finds the best quality that fits.
- **Before and after.** Drag across any image to check the quality.
- **Four formats.** Read and save JPG, PNG, WebP and AVIF.
- **Resizing.** Set a width, a height, or both.
- **Private.** Images are deleted from the server after use. No account, no ads, no watermark.

## Tingy and other tools

| | Tingy | TinyPNG | iLoveIMG | Squoosh |
| --- | --- | --- | --- | --- |
| Images at once | **100** | 20 | 30 | 1 |
| Size limit | 20 MB each | 5 MB each | 200 MB per task | - |
| Set a maximum file size | Yes | - | - | No |
| Choose the quality | Yes, or automatic | Automatic | Automatic | Yes |
| Compare before and after | Yes | Yes | - | Yes |
| Open source | Yes | - | - | Yes |
| Images kept on a server | Deleted after use | Up to 48 hours | Up to 2 hours | Never uploaded |

Free versions, checked on 31 December 2026. A dash means their own pages don't mention it. If your images must never leave your device, use Squoosh.

## How a batch works

```mermaid
flowchart LR
  A[Your images] --> B{Over 4 MB?}
  B -- No --> D[Compress on the server]
  B -- Yes --> C[Temporary storage] --> D
  D -- Done --> E[Saved in your browser for 7 days]
  D -- Server busy --> F[Wait, then try again] --> D
```

The queue starts with 2 images side by side and goes up to 6 while the server copes. If it gets busy, the queue slows down, waits and carries on by itself.

## Run it yourself

You need Node.js 22.18 or newer.

```bash
git clone https://github.com/avinashh10x/tingy.git
cd tingy
npm install
npm run dev
```

Then open http://localhost:3000.

Images up to 4 MB work without any setup. For larger ones, copy `.env.example` to `.env.local` and add a Vercel Blob token.

| Setting | What it does |
| --- | --- |
| `BLOB_READ_WRITE_TOKEN` | Needed for images over 4 MB |
| `RATE_LIMIT_PER_MINUTE` | Images per visitor each minute. 120 if not set |
| `GITHUB_TOKEN` | Optional. Raises the limit for the live star count |
| `NEXT_PUBLIC_GA_ID` | Optional. Google Analytics |

Before you open a pull request:

```bash
npm test
npm run typecheck
npm run lint
```

## Built with

Next.js 16, TypeScript, Tailwind CSS 4, [sharp](https://sharp.pixelplumbing.com/) for the compression and [Motion](https://motion.dev/) for the animations.

## Contributing

Ideas, bug reports and pull requests are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE). The photos on this page are free CC0 images from Wikimedia Commons.

Built by [Avi](https://github.com/avinashh10x).
