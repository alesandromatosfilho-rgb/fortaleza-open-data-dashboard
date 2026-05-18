# Backend - Fortaleza Open Data Dashboard

API em Node.js + Express com banco SQLite local. O banco fica em `data/fortaleza.db` e pode ser recriado a qualquer momento a partir de `data/seed-data.json`.

## Como rodar

```bash
npm install
npm run seed
npm run dev
```

A API sobe em `http://localhost:5000`.

## Rotas

- `GET /health`
- `GET /api/data`
- `GET /api/data?year=2025&category=Saude`
- `GET /api/data/options`
- `GET /api/data/summary`
- `POST /api/data`

## Exemplo de POST

```json
{
  "year": 2025,
  "category": "Saude",
  "district": "Centro",
  "value": 82,
  "description": "Novo indicador",
  "lat": -3.7305,
  "lng": -38.5267,
  "source": "Cadastro manual"
}
```
