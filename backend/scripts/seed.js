const seedData = require('../data/seed-data.json');
const { initializeDatabase, databasePath } = require('../config/database');
const DataPoint = require('../models/DataPoint');

const append = process.argv.includes('--append');

initializeDatabase();
DataPoint.seed(seedData, { reset: !append });

console.log(`${seedData.length} registros carregados em ${databasePath}`);
