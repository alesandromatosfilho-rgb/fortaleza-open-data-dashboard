const express = require('express');
const cors = require('cors');
const { initializeDatabase, databasePath } = require('./config/database');
const dataRoutes = require('./routes/dataRoutes');

const app = express();
const PORT = process.env.PORT || 5000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';

initializeDatabase();

app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    name: 'Fortaleza Open Data API',
    status: 'online',
    database: databasePath,
    endpoints: ['/health', '/api/data', '/api/data/options', '/api/data/summary'],
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', database: databasePath });
});

app.use('/api', dataRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Rota nao encontrada.' });
});

app.use((error, req, res, next) => {
  const statusCode = error.statusCode || 500;
  res.status(statusCode).json({ message: error.message || 'Erro interno do servidor.' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Backend rodando em http://localhost:${PORT}`);
    console.log(`Banco SQLite: ${databasePath}`);
  });
}

module.exports = app;
