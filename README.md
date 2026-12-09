# FINOVA — Personal Finance Management

**Every rupee. Every transaction. One place.**

FINOVA is a full-stack personal finance management application built with React 19, TanStack Start and SQLite.

## Features

- Overview dashboard
- Account management
- Income and expense tracking
- Transaction history
- Budget management
- Financial goals
- Activity tracking
- Local SQLite database

## Tech Stack

- React 19
- JavaScript
- TanStack Start
- TanStack Router
- Vite
- Tailwind CSS
- SQLite
- better-sqlite3

## Requirements

- Node.js 22+
- npm

## Installation

Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd finova
```

Install dependencies:

```bash
npm install
```

Start development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

## Database

FINOVA uses SQLite for local data storage.

The database is stored in:

`data/finova.db`

The database is created and managed by the server-side database layer.

Keep your database and environment secrets private.

## Environment Variables

Create a `.env.local` file if your local configuration requires environment variables.

Never commit API keys, credentials or private configuration files.

## Project Structure

```text
finova/
├── data/
├── src/
│   ├── components/
│   ├── lib/
│   ├── routes/
│   └── start.js
├── package.json
├── vite.config.js
└── wrangler.jsonc
```

## Development

This project is independently maintained as a standalone application.

## License

All rights reserved.
