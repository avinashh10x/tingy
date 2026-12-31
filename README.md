# Tingy – Smart Image Compressor

[![Stars](https://img.shields.io/github/stars/avinashh10x/tingy)](https://github.com/avinashh10x/tingy/stargazers)
[![License: MIT](https://img.shields.io/github/license/avinashh10x/tingy)](LICENSE)
[![Issues](https://img.shields.io/github/issues/avinashh10x/tingy)](https://github.com/avinashh10x/tingy/issues)

Tingy is a free online image compression tool that makes JPG, PNG, WebP and AVIF files smaller and lets you compare every result with its original.

## Features

- Supports JPG, PNG, WEBP, and AVIF image formats  
- Up to 100 images at a time, 20MB each  
- Presets for web, social, email, print and smallest size  
- Interactive before/after comparison slider  
- Optional image resizing with aspect ratio locking  
- Maximum file size mode  
- Rate limit per visitor (`RATE_LIMIT_PER_MINUTE`)  
- Light mode by default, with a dark mode  
- Fully responsive design  
- Images are compressed on the server and not kept  
- Completely free to use

## Tech Stack

- **Framework:** Next.js 16 (App Router)  
- **Language:** TypeScript  
- **Styling:** Tailwind CSS v4  
- **UI:** Radix slider and custom components  
- **Image Processing:** Sharp (libvips)  
- **Animations:** Motion  
- **Notifications:** Sonner  

## Live Demo

Access the live application here:  
https://tingy.byavi.in/

---

## Local Development Setup

Follow the steps below to install and run the project locally.

### Prerequisites
Ensure the following are installed:
- Node.js 22.18 or newer
- npm, pnpm, or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/avinashh10x/tingy.git

# Navigate into the project directory
cd tingy

# Install dependencies
npm install
# or
yarn install
# or
pnpm install
```

### Development Server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open your browser and navigate to:

```
http://localhost:3000
```

### Checks

```bash
npm test
npm run typecheck
npm run lint
```

### Build for Production

```bash
npm run build
npm start
```

---

## Contributions

Contributions, feature requests, and suggestions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) to get started.

## License

[MIT](LICENSE)

---

Made for developers who value performance, quality, and simplicity.
