# ResumeAI

## Project Overview
Web app that accepts a PDF CV, analyzes it with OpenAI, provides scoring/feedback, lets users edit optimized content, and generates professional PDF output.

## Tech Stack
- **Backend**: Python 3.12+ / FastAPI
- **AI**: OpenAI `gpt-4o` (`openai` SDK)
- **PDF Generation**: WeasyPrint + Jinja2
- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS + shadcn/ui

## Commands
- Backend: `cd backend && DYLD_FALLBACK_LIBRARY_PATH=/opt/homebrew/lib uv run uvicorn main:app --reload --port 8000`
- Frontend: `cd frontend && npm run dev`
- Install backend deps: `cd backend && uv sync --no-install-project`
- Install frontend deps: `cd frontend && npm install`
- WeasyPrint system deps: `brew install weasyprint` (installs pango, cairo, gdk-pixbuf)

## Environment
- Set `OPENAI_API_KEY` in `backend/.env`
- macOS requires `DYLD_FALLBACK_LIBRARY_PATH=/opt/homebrew/lib` for WeasyPrint

## Conventions
- Backend uses Pydantic v2 models with strict typing
- Frontend uses TypeScript strict mode
- API routes prefixed with `/api/`
- Components organized by feature in `src/components/`
- shadcn/ui components in `src/components/ui/`
- Tailwind with CSS variables for theming (dark/light)
