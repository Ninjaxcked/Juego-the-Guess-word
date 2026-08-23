import { useState } from 'react';
import { enviarIntento } from '../api/gameApi';

export default function PantallaJuego({ partida, onRondaCompletada, onJuegoTerminado }) {
  const [intento, setIntento] = useState('');
  const [pistas, setPistas] = useState([]);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const resultado = await enviarIntento(partida.idPartida, intento);

      if (resultado.correcto) {
        setPistas([]);
        setIntento('');
        if (resultado.juegoTerminado) {
          onJuegoTerminado(resultado.resumen);
        } else {
          onRondaCompletada(resultado);
        }
      } else {
        setPistas((prev) => [...prev, resultado.pista]);
        setIntento('');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Error al enviar el intento');
    }
  };

  return (
    <div>
      <h2>Turno de: {partida.jugadorQueAdivinaAhora}</h2>
      <p>La palabra tiene {partida.largoPalabra} caracteres</p>

      <form onSubmit={handleSubmit}>
        <input
          value={intento}
          onChange={(e) => setIntento(e.target.value)}
          maxLength={partida.largoPalabra}
        />
        <button type="submit">Adivinar</button>
      </form>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <ul>
        {pistas.map((pista, i) => (
          <li key={i}>{pista}</li>
        ))}
      </ul>
    </div>
  );
}