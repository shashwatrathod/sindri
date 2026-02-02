# Resume Builder Server

Backend API server for the Resume Builder application.

## Features

- RESTful API for managing resume projects and content
- LaTeX template system for resume generation
- PDF export functionality using pdflatex
- MongoDB for document storage

## Prerequisites

- Node.js 18+
- MongoDB 6+
- LaTeX distribution (TeX Live or MiKTeX) for PDF generation

## Getting Started

### Installation

```bash
cd server
pnpm install
```

### Configuration

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

### Running the Server

**Development:**

```bash
pnpm dev
```

**Production:**

```bash
pnpm build
pnpm start
```

### Linting and Formatting

This project uses [gts (Google TypeScript Style)](https://github.com/google/gts) which includes ESLint and Prettier.

**Check for linting errors:**

```bash
pnpm lint
```

**Auto-fix linting errors:**

```bash
pnpm fix
```

**Format code with Prettier:**

```bash
pnpm format
```

### Git Hooks

This project uses Husky to automatically run linting on commit:

- **Pre-commit**: Runs `lint-staged` which auto-fixes staged `.ts` files
- Only lints files you're committing for faster checks
- Configured in `../.husky/pre-commit` and `.lintstagedrc.json`

To bypass hooks (not recommended):

```bash
git commit --no-verify
```

## API Documentation

See detailed API specifications:

- [Project Management APIs](../brain/api_spec_projects.md)
- [Resume Management APIs](../brain/api_spec_resumes.md)
- [Template & Export APIs](../brain/api_spec_templates_export.md)

## Project Structure

```
server/
├── src/
│   ├── config/         # Configuration files
│   ├── models/         # Mongoose models
│   ├── routes/         # API routes
│   ├── controllers/    # Request handlers
│   ├── services/       # Business logic
│   ├── middleware/     # Custom middleware
│   ├── utils/          # Utility functions
│   └── types/          # TypeScript types
├── templates/          # LaTeX templates
└── package.json
```

## Technology Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose
- **Template Engine**: Handlebars
- **LaTeX**: pdflatex (system)
