<div align="center">

<img src="src/app/icon.svg" alt="Dionysus logo" width="72" height="72">

# Dionysus

**Ask questions about any GitHub repository and get answers that point to the code.**

[Live demo](https://diony-sus.vercel.app/) · [Architecture](#architecture) · [How it works](#how-it-works) · [Getting started](#getting-started)

</div>

---

Dionysus reads a GitHub repository, explains every file in it, and lets your team ask about the code in plain English. It also summarises commits and turns meeting recordings into short, timed chapters.

## Features

| Feature | What you get |
| --- | --- |
| **Ask your code** | A streamed answer, with the source files it came from shown beside it |
| **Past questions** | Every answer is saved to a shared Q&A page, so nobody has to ask the same thing twice |
| **Commit summaries** | A short explanation of what changed in each commit, with older ones loading as you scroll |
| **Meeting chapters** | A headline, a summary and start and end times for every topic discussed |
| **Team projects** | An invite link that gives teammates access to the same project |
| **Credits** | 150 free to start, then 50 credits per US dollar through Stripe |

## Architecture

![Dionysus architecture: the browser talks to a Next.js server, which uses PostgreSQL and six outside services](docs/images/architecture.svg)

The colours mean the same thing in every diagram: **blue** is what you see, **teal** is the server, **orange** is the database, **purple** is the AI, and **yellow** is any other outside service.

## How it works

### 1. Indexing a repository

When you create a project, every text file is summarised, and each summary is turned into a list of 768 numbers (an embedding) that captures its meaning. This is what makes the code searchable by meaning and not only by exact words.

![Indexing in five steps: check credits, load files, summarise, embed and save](docs/images/indexing.svg)

### 2. Answering a question

This is retrieval-augmented generation (RAG). The question is turned into numbers in the same way, the closest files are found, and Gemini answers using those files.

![Answering in three steps: retrieve the closest files, add them to the prompt, generate the answer](docs/images/asking.svg)

### 3. Meetings and commits

You can keep using the app while these run. The page updates as results come in.

![Meetings are uploaded, transcribed and split into chapters. Commits are fetched, shown and then summarised](docs/images/meetings-and-commits.svg)

## Tech stack

| Area | Tools |
| --- | --- |
| App | Next.js 15, React 19, TypeScript |
| Interface | Tailwind CSS 4, shadcn/ui, Motion, Three.js |
| API | tRPC 11, TanStack Query, Zod |
| Database | PostgreSQL, pgvector, Prisma 6 |
| AI | Google Gemini, Vercel AI SDK, LangChain (GitHub loader) |
| Services | Clerk, Stripe, AssemblyAI, UploadThing |

## Getting started

You need [Node.js](https://nodejs.org) 20 or newer, [Bun](https://bun.sh), and a PostgreSQL database that supports pgvector, such as [Neon](https://neon.tech).

**1. Get the code**

```bash
git clone https://github.com/priyansh-narang2308/dionysus.git
cd dionysus
bun install
```

**2. Add your keys**

```bash
cp .env.example .env
```

Then fill in `.env`:

| Variable | Where to get it |
| --- | --- |
| `DATABASE_URL` | Your PostgreSQL provider |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | [Clerk](https://clerk.com) |
| `GEMINI_API_KEY` | [Google AI Studio](https://aistudio.google.com/apikey) |
| `ASSEMBLYAI_API_KEY` | [AssemblyAI](https://www.assemblyai.com/dashboard) |
| `UPLOADTHING_TOKEN` | [UploadThing](https://uploadthing.com/dashboard) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY` | [Stripe](https://dashboard.stripe.com/test/apikeys), in test mode |
| `STRIPE_WEBHOOK_SECRET` | The Stripe webhook for `/api/webhook/stripe` |
| `NEXT_PUBLIC_BASE_URL` | `http://localhost:3000` while developing |
| `GITHUB_TOKEN` | Optional. Raises GitHub's limit from 60 to 5,000 requests an hour |

**3. Create the tables and start the app**

```bash
bun run db:push
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

> [!NOTE]
> Gemini's free tier has a daily request limit. If it runs out while a repository is being indexed, the files are still saved and the missing summaries are filled in later.

## Commands

| Command | What it does |
| --- | --- |
| `bun run dev` | Starts the app for development |
| `bun run build` | Makes a production build |
| `bun run start` | Runs the production build |
| `bun run check` | Checks code style and types |
| `bun run db:push` | Applies `schema.prisma` to the database |
| `bun run db:studio` | Opens a page for browsing the database |

## Project structure

```text
dionysus/
├── docs/images/       Diagrams used in this README
├── prisma/            Database schema
├── public/            Static files
├── scripts/           One-off maintenance scripts
└── src/
    ├── app/           Pages and API routes
    ├── components/    Shared interface components
    ├── hooks/         Shared React hooks
    ├── lib/           GitHub, Gemini, AssemblyAI and Stripe code
    ├── server/        tRPC routers and database access
    ├── styles/        Global styles
    └── trpc/          tRPC client
```

## License

Personal use, or as specified by the repository owner.
