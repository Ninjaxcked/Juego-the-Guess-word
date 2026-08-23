import { useState } from 'react';
import PantallaInicio from './components/Home';
import PantallaJuego from './components/Game';
import PantallaResultado from './components/Resume';
import PantallaHistorial from './components/History';
import { iniciarPartida } from './api/gameApi';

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
    <div style={{ maxWidth: 600, margin: '0 auto', padding: 20 }}>
      {pantalla === 'inicio' && <PantallaInicio onIniciar={handleIniciar} />}

      {pantalla === 'juego' && (
        <PantallaJuego
          partida={partidaActual}
          onRondaCompletada={handleRondaCompletada}
          onJuegoTerminado={handleJuegoTerminado}
        />
      )}

      {pantalla === 'resultado' && (
        <PantallaResultado
          resumen={resumenFinal}
          onVolverAJugar={() => setPantalla('inicio')}
          onVerHistorial={() => setPantalla('historial')}
        />
      )}

      {pantalla === 'historial' && (
        <PantallaHistorial onVolver={() => setPantalla('inicio')} />
      )}
    </div>
  );
}

export default App;