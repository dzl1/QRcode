# QR Code Generator

A modern, fully-featured QR code generator built with **Next.js 15** and **Tailwind CSS v4**.

## Features

- **Custom colors** — foreground & background color pickers
- **Logo overlay** — upload any image to embed in the center
- **Adjustable size** — 128px → 600px via slider
- **Error correction levels** — L / M / Q / H
- **Download PNG** — high-quality raster export
- **Download SVG** — infinitely scalable vector export
- **Copy to clipboard** — one-click PNG copy
- **Embeddable widget** — dedicated `/embed` route for iframe use

---

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

1. Push this repo to GitHub
2. Import into [vercel.com/new](https://vercel.com/new)
3. Click **Deploy** — no extra configuration needed

---

## Embed as a Widget

After deploying, use the `/embed` route as an iframe on any page or platform:

```html
<iframe
  src="https://your-app.vercel.app/embed"
  width="520"
  height="660"
  style="border:none; border-radius:16px; overflow:hidden;"
  title="QR Code Generator"
></iframe>
```

### Platforms

| Platform | How to embed |
|---|---|
| Webflow | Embed block → paste the `<iframe>` |
| Framer | Insert → Embed → paste the URL |
| Notion | `/embed` block → paste the URL |
| Squarespace | Code block → paste the `<iframe>` |
| WordPress | Custom HTML block → paste the `<iframe>` |
| Any HTML page | Drop the `<iframe>` tag anywhere |

---

## Tech Stack

- [Next.js 15](https://nextjs.org/) — App Router
- [Tailwind CSS v4](https://tailwindcss.com/)
- [qrcode](https://www.npmjs.com/package/qrcode) — QR generation (canvas + SVG)
- TypeScript
