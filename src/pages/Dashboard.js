import React, { useEffect, useMemo, useState } from 'react';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function formatNumber(value) {
  return new Intl.NumberFormat('pt-BR', {
    maximumFractionDigits: 1,
  }).format(Number(value || 0));
}

function Dashboard() {
  const [data, setData] = useState([]);
  const [summary, setSummary] = useState(null);
  const [options, setOptions] = useState({ years: [], categories: [], districts: [] });
  const [filters, setFilters] = useState({ year: '', category: '', district: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    return params.toString();
  }, [filters]);

  useEffect(() => {
    if (typeof fetch !== 'function') return;

    fetch(`${API_BASE_URL}/data/options`)
      .then((response) => response.json())
      .then(setOptions)
      .catch(() => setOptions({ years: [], categories: [], districts: [] }));
  }, []);

  useEffect(() => {
    if (typeof fetch !== 'function') {
      setLoading(false);
      setError('Fetch API indisponivel neste ambiente.');
      return;
    }

    const suffix = queryString ? `?${queryString}` : '';
    setLoading(true);
    setError('');

    Promise.all([
      fetch(`${API_BASE_URL}/data${suffix}`).then((response) => {
        if (!response.ok) throw new Error('Nao foi possivel carregar os dados.');
        return response.json();
      }),
      fetch(`${API_BASE_URL}/data/summary${suffix}`).then((response) => {
        if (!response.ok) throw new Error('Nao foi possivel carregar o resumo.');
        return response.json();
      }),
    ])
      .then(([records, dashboardSummary]) => {
        setData(records);
        setSummary(dashboardSummary);
      })
      .catch((requestError) => {
        setError(requestError.message);
        setData([]);
        setSummary(null);
      })
      .finally(() => setLoading(false));
  }, [queryString]);

  const maxValue = Math.max(...data.map((item) => Number(item.value)), 1);
  const overview = summary?.overview || {};

  function updateFilter(event) {
    setFilters((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  return (
    <div className="dashboard-container">
      <section className="dashboard-hero">
        <div>
          <p className="eyebrow">Dados publicos demonstrativos</p>
          <h2>Dashboard de Dados Abertos de Fortaleza</h2>
          <p>
            Consulte indicadores por ano, categoria e bairro usando uma API propria com banco SQLite local.
          </p>
        </div>
        <div className="api-status">
          <span>API</span>
          <strong>{error ? 'offline' : 'online'}</strong>
        </div>
      </section>

      <section className="filters" aria-label="Filtros do dashboard">
        <label>
          Ano
          <select name="year" value={filters.year} onChange={updateFilter}>
            <option value="">Todos</option>
            {options.years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </label>

        <label>
          Categoria
          <select name="category" value={filters.category} onChange={updateFilter}>
            <option value="">Todas</option>
            {options.categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        <label>
          Bairro
          <select name="district" value={filters.district} onChange={updateFilter}>
            <option value="">Todos</option>
            {options.districts.map((district) => (
              <option key={district} value={district}>
                {district}
              </option>
            ))}
          </select>
        </label>
      </section>

      {error && <p className="status-message error">{error}. Inicie o backend em http://localhost:5000.</p>}
      {loading && <p className="status-message">Carregando indicadores...</p>}

      <section className="metric-grid" aria-label="Resumo dos indicadores">
        <article className="metric-card">
          <span>Registros</span>
          <strong>{formatNumber(overview.totalRecords)}</strong>
        </article>
        <article className="metric-card">
          <span>Soma dos indices</span>
          <strong>{formatNumber(overview.totalValue)}</strong>
        </article>
        <article className="metric-card">
          <span>Media</span>
          <strong>{formatNumber(overview.averageValue)}</strong>
        </article>
      </section>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-header">
            <h3>Indicadores por bairro</h3>
            <span>{data.length} itens</span>
          </div>
          <div className="bar-list">
            {data.map((item) => (
              <div className="bar-row" key={item.id}>
                <div>
                  <strong>{item.district}</strong>
                  <span>
                    {item.category} - {item.year}
                  </span>
                </div>
                <div className="bar-track" aria-hidden="true">
                  <span style={{ width: `${Math.max((Number(item.value) / maxValue) * 100, 4)}%` }} />
                </div>
                <strong>{formatNumber(item.value)}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h3>Categorias</h3>
          </div>
          <ul className="category-list">
            {(summary?.byCategory || []).map((item) => (
              <li key={item.category}>
                <span>{item.category}</span>
                <strong>{formatNumber(item.totalValue)}</strong>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="panel data-panel">
        <div className="panel-header">
          <h3>Base de dados</h3>
          <span>SQLite local no backend</span>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Ano</th>
                <th>Categoria</th>
                <th>Bairro</th>
                <th>Valor</th>
                <th>Fonte</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={`row-${item.id}`}>
                  <td>{item.year}</td>
                  <td>{item.category}</td>
                  <td>{item.district}</td>
                  <td>{formatNumber(item.value)}</td>
                  <td>{item.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
