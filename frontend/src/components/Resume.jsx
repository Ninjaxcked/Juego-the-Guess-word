export default function PantallaResultado({ resumen, onVolverAJugar, onVerHistorial }) {
  const jugadores = Object.keys(resumen).filter(
    (k) => k !== 'ganador' && k !== 'resultado'
  );

  return (
    <div className="app-card">
      <h2>Resultado final</h2>
      <p className="ganador-banner">
        {resumen.resultado === 'gane' ? `🏆 Ganó ${resumen.ganador}` : '🤝 Empate'}
      </p>
      {jugadores.map((nombre) => (
        <div key={nombre} className="resultado-jugador">
          <h3>{nombre}</h3>
          <p>Intentos por ronda: {resumen[nombre].intentosPorRonda.join(', ')}</p>
          <p>Total de intentos: {resumen[nombre].totalIntentos}</p>
          <p>Tiempo total: {(resumen[nombre].tiempoTotalMs / 1000).toFixed(1)}s</p>
        </div>
      ))}
      <div className="button-row">
        <button onClick={onVolverAJugar}>Jugar de nuevo</button>
        <button className="secondary" onClick={onVerHistorial}>Ver historial</button>
      </div>
    </div>
  );
}