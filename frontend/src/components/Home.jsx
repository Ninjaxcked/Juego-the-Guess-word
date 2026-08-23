import { useState } from 'react';

export default function PantallaInicio({ onIniciar }) {
  const [nombre1, setNombre1] = useState('');
  const [nombre2, setNombre2] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (nombre1.trim() && nombre2.trim()) {
      onIniciar(nombre1.trim(), nombre2.trim());
    }
  };

  return (
    <div className="app-card">
      <h1>🔤 Batalla de Palabras</h1>
      <form onSubmit={handleSubmit} className="form-group">
        <input placeholder="Nombre jugador 1" value={nombre1} onChange={(e) => setNombre1(e.target.value)} />
        <input placeholder="Nombre jugador 2" value={nombre2} onChange={(e) => setNombre2(e.target.value)} />
        <button type="submit">Iniciar partida</button>
      </form>
    </div>
  );
}