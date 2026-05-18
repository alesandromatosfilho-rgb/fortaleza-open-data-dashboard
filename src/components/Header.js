import React from 'react';
import '../styles/App.css';

function Header() {
  return (
    <header className="App-header">
      <h1>Fortaleza Open Data Dashboard</h1>
      <nav>
        <ul>
          <li><a href="/">Dashboard</a></li>
          <li><a href="https://dados.fortaleza.ce.gov.br/" target="_blank" rel="noreferrer">Portal de Dados</a></li>
        </ul>
      </nav>
    </header>
  );
}

export default Header;
