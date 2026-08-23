import { useState } from 'react';
import { enviarIntento } from '../api/gameApi';

export default function Game({ partida, onRondaCompletada, onJuegoTerminado }) {
  const [intento, setIntento] = useState('');
  const [error, setError] = useState('');
  const [casillas, setCasillas] = useState(Array(partida.largoPalabra).fill(null));
  const [historialIntentos, setHistorialIntentos] = useState([]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const resultado = await enviarIntento(partida.idPartida, intento);

      if (resultado.correcto) {
        setHistorialIntentos((prev) => [...prev, `${intento} — ¡Correcto!`]);
        setIntento('');

        if (resultado.juegoTerminado) {
          onJuegoTerminado(resultado.resumen);
        } else {
          onRondaCompletada(resultado);
        }
      } else {
        if (resultado.posicion) {
          setCasillas((prev) => {
            const nuevas = [...prev];
            nuevas[resultado.posicion - 1] = resultado.letra;
            return nuevas;
          });
        }
        setHistorialIntentos((prev) => [...prev, `${intento} — ${resultado.pista}`]);
        setIntento('');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Error al enviar el intento');
    }
  };

  return (
    <div className="app-card">
      <h2>Turno de: {partida.jugadorQueAdivinaAhora}</h2>
      <p className="turno-info">La palabra tiene {partida.largoPalabra} caracteres</p>

      <div className="tiles-row">
        {casillas.map((letra, i) => (
          <div key={i} className={`tile ${letra ? 'filled' : ''}`}>
            {letra || ''}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="form-group">
        <input
          value={intento}
          onChange={(e) => setIntento(e.target.value)}
          maxLength={partida.largoPalabra}
          autoFocus
        />
        <button type="submit">Adivinar</button>
      </form>

      {error && <p className="error-msg">{error}</p>}

      <ul className="historial-intentos">
        {historialIntentos.map((linea, i) => (
          <li key={i}>{linea}</li>
        ))}
      </ul>
    </div>
  );
}