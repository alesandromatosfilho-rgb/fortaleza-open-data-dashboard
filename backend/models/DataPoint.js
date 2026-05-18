const { db } = require('../config/database');

const SELECT_COLUMNS = `
  id,
  year,
  category,
  district,
  value,
  description,
  lat,
  lng,
  source,
  created_at AS createdAt,
  updated_at AS updatedAt
`;

const SORT_COLUMNS = {
  year: 'year',
  category: 'category',
  district: 'district',
  value: 'value',
  createdAt: 'created_at',
};

function getSortColumn(sort) {
  return SORT_COLUMNS[sort] || 'district';
}

function getSortDirection(order) {
  return String(order).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
}

function buildFilters(filters = {}) {
  const clauses = [];
  const params = [];

  if (filters.year) {
    const year = Number(filters.year);
    if (Number.isInteger(year)) {
      clauses.push('year = ?');
      params.push(year);
    }
  }

  if (filters.category) {
    clauses.push('LOWER(category) = LOWER(?)');
    params.push(String(filters.category));
  }

  if (filters.district) {
    clauses.push('LOWER(district) LIKE LOWER(?)');
    params.push(`%${String(filters.district)}%`);
  }

  return {
    clause: clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '',
    params,
  };
}

function findById(id) {
  return db.prepare(`SELECT ${SELECT_COLUMNS} FROM data_points WHERE id = ?`).get(id);
}

function findAll(filters = {}) {
  const { clause, params } = buildFilters(filters);
  const sortColumn = getSortColumn(filters.sort);
  const sortDirection = getSortDirection(filters.order);

  return db
    .prepare(`SELECT ${SELECT_COLUMNS} FROM data_points ${clause} ORDER BY ${sortColumn} ${sortDirection}, id ASC`)
    .all(...params);
}

function getOptions() {
  const years = db.prepare('SELECT DISTINCT year FROM data_points ORDER BY year DESC').all();
  const categories = db.prepare('SELECT DISTINCT category FROM data_points ORDER BY category ASC').all();
  const districts = db.prepare('SELECT DISTINCT district FROM data_points ORDER BY district ASC').all();

  return {
    years: years.map((item) => item.year),
    categories: categories.map((item) => item.category),
    districts: districts.map((item) => item.district),
  };
}

function getSummary(filters = {}) {
  const { clause, params } = buildFilters(filters);
  const overview = db
    .prepare(`
      SELECT
        COUNT(*) AS totalRecords,
        COALESCE(ROUND(SUM(value), 2), 0) AS totalValue,
        COALESCE(ROUND(AVG(value), 2), 0) AS averageValue,
        MIN(year) AS firstYear,
        MAX(year) AS lastYear
      FROM data_points
      ${clause}
    `)
    .get(...params);

  const byCategory = db
    .prepare(`
      SELECT category, COUNT(*) AS totalRecords, ROUND(SUM(value), 2) AS totalValue
      FROM data_points
      ${clause}
      GROUP BY category
      ORDER BY totalValue DESC
    `)
    .all(...params);

  const topDistricts = db
    .prepare(`
      SELECT district, ROUND(SUM(value), 2) AS totalValue
      FROM data_points
      ${clause}
      GROUP BY district
      ORDER BY totalValue DESC
      LIMIT 5
    `)
    .all(...params);

  return { overview, byCategory, topDistricts };
}

function validatePayload(payload = {}) {
  const errors = [];
  const year = Number(payload.year);
  const value = Number(payload.value);
  const lat = payload.lat ?? payload.location?.lat;
  const lng = payload.lng ?? payload.location?.lng;

  const data = {
    year,
    category: String(payload.category || '').trim(),
    district: String(payload.district || '').trim(),
    value,
    description: payload.description ? String(payload.description).trim() : null,
    lat: lat === undefined || lat === null || lat === '' ? null : Number(lat),
    lng: lng === undefined || lng === null || lng === '' ? null : Number(lng),
    source: payload.source ? String(payload.source).trim() : 'Cadastro manual',
  };

  if (!Number.isInteger(data.year) || data.year < 2000 || data.year > 2100) {
    errors.push('year deve ser um ano valido entre 2000 e 2100.');
  }

  if (!data.category) {
    errors.push('category e obrigatorio.');
  }

  if (!data.district) {
    errors.push('district e obrigatorio.');
  }

  if (!Number.isFinite(data.value) || data.value < 0) {
    errors.push('value deve ser um numero maior ou igual a zero.');
  }

  if (data.lat !== null && (!Number.isFinite(data.lat) || data.lat < -90 || data.lat > 90)) {
    errors.push('lat deve ser uma latitude valida.');
  }

  if (data.lng !== null && (!Number.isFinite(data.lng) || data.lng < -180 || data.lng > 180)) {
    errors.push('lng deve ser uma longitude valida.');
  }

  if (errors.length > 0) {
    const error = new Error(errors.join(' '));
    error.statusCode = 400;
    throw error;
  }

  return data;
}

function create(payload) {
  const data = validatePayload(payload);
  const result = db
    .prepare(`
      INSERT INTO data_points (year, category, district, value, description, lat, lng, source)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      data.year,
      data.category,
      data.district,
      data.value,
      data.description,
      data.lat,
      data.lng,
      data.source,
    );

  return findById(Number(result.lastInsertRowid));
}

function seed(records, options = {}) {
  if (!Array.isArray(records)) {
    throw new Error('Seed precisa receber uma lista de registros.');
  }

  if (options.reset) {
    db.exec("DELETE FROM data_points; DELETE FROM sqlite_sequence WHERE name = 'data_points';");
  }

  const insert = db.prepare(`
    INSERT INTO data_points (year, category, district, value, description, lat, lng, source)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  db.exec('BEGIN');
  try {
    for (const record of records) {
      const data = validatePayload(record);
      insert.run(
        data.year,
        data.category,
        data.district,
        data.value,
        data.description,
        data.lat,
        data.lng,
        data.source,
      );
    }
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

module.exports = {
  findAll,
  findById,
  getOptions,
  getSummary,
  create,
  seed,
};
