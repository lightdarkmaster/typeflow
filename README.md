# TypeFlow

TypeFlow is a minimalist, keyboard-first typing test website built with Next.js. It lets you practice typing with randomized words, track speed and accuracy in real time, and view a clean results summary after each test.

> Inspired by the typing experience of [Monkeytype](https://monkeytype.com/). TypeFlow is not affiliated with or endorsed by Monkeytype.

## Features

- **Typing test modes**
  - Time mode: 10, 15, 30, 60, 120 seconds
  - Word mode: 10, 25, 50, 100 words
- **Word categories**
  - Common English, Advanced English, Random, Numbers, Punctuation, Mixed
- **Real-time stats**
  - WPM, accuracy, correct/incorrect characters, elapsed time
- **Results screen**
  - Final WPM, raw WPM, accuracy, consistency, character breakdown, WPM-over-time chart
- **Customization (session-only)**
  - Dark/light theme, accent color
  - Font family/size, typing width, caret style
  - Live WPM/accuracy toggles, punctuation/numbers options, backspace toggle
- **Keyboard-first UX**
  - Start typing to begin
  - `Esc` to reset
  - `Tab + Enter` to restart
  - `Enter` to start a new test from results
- **Responsive UI**
  - Optimized layouts for desktop, tablet, and mobile screens

## Tech Stack

- [Next.js](https://nextjs.org/) (App Router)
- [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Framer Motion](https://www.framer.com/motion/) (subtle UI animations)
- [Lucide React](https://lucide.dev/) (icons)

## Getting Started

### Prerequisites

- Node.js 20+ (recommended)
- npm

### Install

```bash
npm install
```

### Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

```bash
npm run dev      # Start local development server
npm run build    # Create a production build
npm run start    # Run the production server
npm run lint     # Run ESLint
npm run test     # Run unit tests (Vitest)
```

## Project Structure

```text
app/                  # Next.js App Router entry (layout, page, global styles)
components/
  layout/             # Header/Footer
  typing/             # Typing test UI and orchestration
  results/            # Results screen
  settings/           # Settings dialog
hooks/                # Typing test state/timer/input hook
lib/                  # Word generation and stat calculations
types/                # Shared TypeScript types
tests/                # Unit tests (Vitest)
```

## Notes

- **No persistence:** test progress, results, and settings are stored in React state only.
- **No backend/auth/database:** the app runs entirely on the frontend.
- Refreshing the page resets the current test and settings.

## Deployment

You can deploy this app like any standard Next.js project (for example, on [Vercel](https://vercel.com/)).

```bash
npm run build
npm run start
```

## License

This project is for personal/educational use unless you add a license.
