import { useState } from 'react';
import PantallaInicio from './components/Home';
import PantallaResultado from './components/Resume';
import PantallaHistorial from './components/History';
import { iniciarPartida } from './api/gameApi';
import Game from './components/Game';

function App() {
  const [pantalla, setPantalla] = useState('inicio'); // inicio | juego | resultado | historial
  const [partidaActual, setPartidaActual] = useState(null);
  const [resumenFinal, setResumenFinal] = useState(null);

  const handleIniciar = async (nombre1, nombre2) => {
    const data = await iniciarPartida(nombre1, nombre2);
    setPartidaActual(data);
    setPantalla('juego');
  };

  const handleRondaCompletada = (resultado) => {
    setPartidaActual((prev) => ({ ...prev, ...resultado }));
  };

  const handleJuegoTerminado = (resumen) => {
    setResumenFinal(resumen);
    setPantalla('resultado');
  };

  return (
    <>
      {pantalla === 'inicio' && <PantallaInicio onIniciar={handleIniciar} />}
      
      {pantalla === 'juego' && (
        <Game
          key={partidaActual.turnoActual}
          partida={partidaActual}
          onRondaCompletada={handleRondaCompletada}
          onJuegoTerminado={handleJuegoTerminado}
        />
      )}
      {pantalla === 'resultado' && (
        <PantallaResultado resumen={resumenFinal} onVolverAJugar={() => setPantalla('inicio')} onVerHistorial={() => setPantalla('historial')} />
      )}
      {pantalla === 'historial' && <PantallaHistorial onVolver={() => setPantalla('inicio')} />}
    </>
  );
}

export default App;