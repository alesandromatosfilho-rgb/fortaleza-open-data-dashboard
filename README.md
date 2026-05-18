# Fortaleza Open Data Dashboard

Projeto fullstack para portfolio/GitHub com frontend em React, backend em Express e banco SQLite local ja incluso no backend.

> Os dados carregados inicialmente sao demonstrativos. Para usar dados oficiais, substitua `backend/data/seed-data.json` por dados do portal da Prefeitura de Fortaleza e rode o seed novamente.

## Stack

- React
- Node.js
- Express
- SQLite via `node:sqlite`

## Como Rodar

Abra dois terminais.

### 1. Backend

```bash
cd backend
npm install
npm run seed
npm run dev
```

API: `http://localhost:5000`

### 2. Frontend

```bash
npm install
npm start
```

Site: `http://localhost:3000`

## Rotas Da API

- `GET /health`
- `GET /api/data`
- `GET /api/data?year=2025&category=Saude`
- `GET /api/data/options`
- `GET /api/data/summary`
- `POST /api/data`

## Estrutura

```txt
backend/
  config/database.js
  data/fortaleza.db
  data/seed-data.json
  models/DataPoint.js
  routes/dataRoutes.js
  scripts/seed.js
  server.js
src/
  components/
  pages/Dashboard.js
  styles/App.css
```

## Publicando No GitHub

Antes de subir, confirme que `node_modules` nao entrou no commit. O projeto deve subir com os arquivos de codigo, `package.json`, `package-lock.json`, dados seed e o banco SQLite demonstrativo.
