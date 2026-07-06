# FormCraft

FormCraft is a modern, high-performance form builder built with the PERN stack (PostgreSQL, Express, React, Node.js). It features a beautiful, glassmorphism-inspired UI, robust drag-and-drop form creation, comprehensive analytics, and AI-powered form generation.

## Features
- **Drag-and-Drop Form Builder**: Easily construct forms with multiple question types (Short Text, Long Text, Multiple Choice, Checkbox, Dropdown, Rating, Date, File Upload).
- **AI Form Generation**: Generate complete, professional forms instantly from a single prompt using Google's Gemini AI.
- **Advanced Analytics**: Real-time response tracking, completion rates, average times, and detailed visual breakdowns for every question.
- **Monetization & Plans**: Built-in Free and Pro plan system with usage limits (e.g., 3 forms per free account, Pro-only CSV export and AI generation).
- **File Uploads**: Supports respondent file uploads out-of-the-box.
- **Beautiful UI**: Built with Tailwind CSS and Framer Motion for a sleek, responsive, and highly interactive user experience.

## Architecture

```mermaid
graph TD
    Client[React + Vite + Tailwind] --> API(Express.js API)
    API --> Controller(Controllers)
    Controller --> Prisma(Prisma ORM)
    Prisma --> DB[(PostgreSQL)]
    
    API -.-> AI[Google Gemini API]
    
    subgraph Frontend [Client-Side]
        Client
    end
    
    subgraph Backend [Server-Side]
        API
        Controller
        Prisma
    end
```

## Setup & Local Development

This project is structured as a monorepo containing both the `client` and `server`.

### Prerequisites
- Node.js (v18+)
- PostgreSQL database (or Supabase Postgres connection string)
- Gemini API Key (for AI features)

### 1. Database Setup
Ensure you have a PostgreSQL instance running. You can easily set one up for free on [Supabase](https://supabase.com/).

### 2. Backend Setup
```bash
cd server
npm install

# Set up your environment variables
cp .env.example .env
# Edit .env and add your DATABASE_URL, JWT_SECRET, and GEMINI_API_KEY

# Run database migrations
npx prisma migrate dev --name init

# Start the development server
npm run dev
```

### 3. Frontend Setup
```bash
cd client
npm install

# Start the Vite development server
npm run dev
```

The frontend will run on `http://localhost:5173` and automatically proxy API requests to the backend on `http://localhost:5000`.

## Deployment

- **Frontend**: Designed to be deployed on **Vercel**. Simply connect the repository, set the root directory to `client`, and ensure the build command is `npm run build`.
- **Backend**: Designed to be deployed on **Render** or similar Node.js hosting. Set the root directory to `server`, build command to `npm install && npx prisma generate`, and start command to `npm start`.
- **Database**: **Supabase** PostgreSQL is recommended.


