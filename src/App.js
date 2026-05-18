import React from 'react';
import './styles/App.css';
import Header from './components/Header';
import Footer from './components/Footer';
import Dashboard from './pages/Dashboard';

function App() {
  return (
    <div className="App">
      <Header />
      <main className="App-content">
        <Dashboard />
      </main>
      <Footer />
    </div>
  );
}

export default App;