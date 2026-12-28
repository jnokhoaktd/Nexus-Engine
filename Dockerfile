# Multi-stage single-origin production image:
# Stage 1 builds the Cosmic Obsidian React SPA; Stage 2 serves `/` + `/api/*` via FastAPI.
FROM node:22-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json* ./
RUN npm install --legacy-peer-deps
COPY frontend ./
RUN npm run build

FROM python:3.11-slim AS runtime
WORKDIR /app

COPY backend/requirements.txt ./backend/requirements.txt
RUN pip install --no-cache-dir -r ./backend/requirements.txt

COPY backend/app ./backend/app
COPY backend/.env.example ./backend/.env.example
COPY HUONG_DAN_SU_DUNG_NEXUS_2_TRANG_A4.html ./HUONG_DAN_SU_DUNG_NEXUS_2_TRANG_A4.html
COPY --from=frontend-builder /app/frontend/dist ./frontend/dist

ENV NEXUS_HOST=0.0.0.0
ENV NEXUS_PORT=8000
ENV NEXUS_FRONTEND_DIST=/app/frontend/dist

EXPOSE 8000
WORKDIR /app/backend

CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
