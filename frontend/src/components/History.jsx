import { useEffect, useState } from 'react';
import { obtenerHistorial } from '../api/gameApi';

export default function PantallaHistorial({ onVolver }) {
  const [historial, setHistorial] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    obtenerHistorial().then((data) => {
      setHistorial(data);
      setCargando(false);
    });
  }, []);

  if (cargando) return <p>Cargando historial...</p>;

  return (
    <div className="app-card">
      <h2>Historial de partidas</h2>
      <div className="button-row">
        <button className="secondary" onClick={onVolver}>Volver</button>
      </div>
      {cargando ? (
        <p className="turno-info">Cargando historial...</p>
      ) : (
        <table className="historial-tabla">
          <thead>
            <tr><th>Fecha</th><th>Jugador 1</th><th>Jugador 2</th><th>Resultado</th><th>Ganador</th></tr>
          </thead>
          <tbody>
            {historial.map((partida, i) => (
              <tr key={i}>
                <td>{new Date(partida.fecha).toLocaleDateString()}</td>
                <td>{partida.jugador1} ({partida.resumen[partida.jugador1].totalIntentos})</td>
                <td>{partida.jugador2} ({partida.resumen[partida.jugador2].totalIntentos})</td>
                <td>{partida.resumen.resultado}</td>
                <td>{partida.resumen.ganador || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}