export default function PantallaResultado({ resumen, onVolverAJugar, onVerHistorial }) {
  const jugadores = Object.keys(resumen).filter(
    (k) => k !== 'ganador' && k !== 'resultado'
  );

  return (
    <div>
      <h2>Resultado: {resumen.resultado === 'gane' ? `Ganó ${resumen.ganador}` : 'Empate'}</h2>

      {jugadores.map((nombre) => (
        <div key={nombre}>
          <h3>{nombre}</h3>
          <p>Intentos por ronda: {resumen[nombre].intentosPorRonda.join(', ')}</p>
          <p>Total de intentos: {resumen[nombre].totalIntentos}</p>
          <p>Tiempo total: {(resumen[nombre].tiempoTotalMs / 1000).toFixed(1)}s</p>
        </div>
      ))}

      <button onClick={onVolverAJugar}>Jugar de nuevo</button>
      <button onClick={onVerHistorial}>Ver historial</button>
    </div>
  );
}