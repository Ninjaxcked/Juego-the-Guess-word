const express = require('express');
const cors = require('cors');
const { obtenerPalabraSecreta } = require('./wordService.js');
const { inicializarDB, guardarPartidaEnHistorial, obtenerHistorial } = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

const partidas = {};
let contadorId = 1;

app.post('/game/start', (req, res) => {
  if (!req.body || typeof req.body !== 'object') {
    return res.status(400).json({ error: 'El body debe ser JSON válido con Content-Type: application/json' });
  }

  const { nombreJugador1, nombreJugador2 } = req.body;

  if (!nombreJugador1 || !nombreJugador2) {
    return res.status(400).json({ error: 'Faltan nombres de los jugadores' });
  }

  const invertido = Math.random() < 0.5;
  const jugador1 = invertido ? nombreJugador2 : nombreJugador1;
  const jugador2 = invertido ? nombreJugador1 : nombreJugador2;

  const palabraSecreta = obtenerPalabraSecreta();

  const id = contadorId++;

  const ordenTurnos = [jugador1, jugador2, jugador1, jugador2, jugador1, jugador2];

  partidas[id] = {
    id,
    jugador1,
    jugador2,
    ordenTurnos,
    turnoActual: 1,
    palabraSecretaActual: palabraSecreta,
    intentosRondaActual: 0,
    posicionesReveladasRonda: [],  
    inicioRondaTimestamp: Date.now(),
    resultados: { 
      [jugador1]: { intentosPorRonda: [], tiempoTotalMs: 0 },
      [jugador2]: { intentosPorRonda: [], tiempoTotalMs: 0 },
     },
    finalizada: false,
  };

  res.json({
    idPartida: id,
    jugador1,
    jugador2,
    turnoActual: 1,
    jugadorQueAdivinaAhora: ordenTurnos[0],
    largoPalabra: palabraSecreta.length,
  });
});

app.post('/game/guess', async (req, res) => {
  if (!req.body || typeof req.body !== 'object') {
    return res.status(400).json({ error: 'El body debe ser JSON válido con Content-Type: application/json' });
  }

  const { idPartida, intento } = req.body;
  const partida = partidas[idPartida];

  if (!partida) {
    return res.status(404).json({ error: 'Partida no encontrada' });
  }
  if (partida.finalizada) {
    return res.status(400).json({ error: 'Esta partida ya terminó' });
  }
  if (!intento || typeof intento !== 'string') {
    return res.status(400).json({ error: 'Falta el intento' });
  }

  const jugadorActual = partida.ordenTurnos[partida.turnoActual - 1];
  const palabra = partida.palabraSecretaActual;

  if (intento.length !== palabra.length) {
    return res.status(400).json({
      error: `El intento debe tener ${palabra.length} caracteres`,
    });
  }

  partida.intentosRondaActual++;

  const intentoNormalizado = intento.toLowerCase();
  const esCorrecto = intentoNormalizado === palabra;

  // Caso: adivinó la palabra completa
  if (esCorrecto) {
    const tiempoRondaMs = Date.now() - partida.inicioRondaTimestamp;

    partida.resultados[jugadorActual].intentosPorRonda.push(partida.intentosRondaActual);
    partida.resultados[jugadorActual].tiempoTotalMs += tiempoRondaMs;

    const eraUltimoTurno = partida.turnoActual === 6;

    if (eraUltimoTurno) {
  partida.finalizada = true;
  const resumen = construirResumen(partida);

  await guardarPartidaEnHistorial({
    fecha: new Date().toISOString(),
    jugador1: partida.jugador1,
    jugador2: partida.jugador2,
    resumen,
  });

  return res.json({
    correcto: true,
    mensaje: `¡Correcto! La palabra era "${palabra}".`,
    intentosRonda: partida.intentosRondaActual,
    juegoTerminado: true,
    resumen,
  });
}

    partida.turnoActual++;
    partida.intentosRondaActual = 0;
    partida.posicionesReveladasRonda = [];
    partida.inicioRondaTimestamp = Date.now();

    const nuevaPalabra = obtenerPalabraSecreta();
    partida.palabraSecretaActual = nuevaPalabra;
    return res.json({
      correcto: true,
      mensaje: `¡Correcto! La palabra era "${palabra}".`,
      juegoTerminado: false,
      turnoActual: partida.turnoActual,
      jugadorQueAdivinaAhora: partida.ordenTurnos[partida.turnoActual - 1],
      largoPalabra: nuevaPalabra.length,
    });
  }

   // Caso: intento incorrecto, generar UNA pista de posición
    const posicionesCorrectas = [];
    for (let i = 0; i < palabra.length; i++) {
      if (intentoNormalizado[i] === palabra[i]) {
        posicionesCorrectas.push(i);
      }
    }

    // Prioriza posiciones que aún no se han revelado en esta ronda
    const posicionesNuevas = posicionesCorrectas.filter(
      (p) => !partida.posicionesReveladasRonda.includes(p)
    );

    let posicionElegida = null;
    if (posicionesNuevas.length > 0) {
      posicionElegida = posicionesNuevas[Math.floor(Math.random() * posicionesNuevas.length)];
    } else if (posicionesCorrectas.length > 0) {
      posicionElegida = posicionesCorrectas[Math.floor(Math.random() * posicionesCorrectas.length)];
    }

    if (posicionElegida !== null) {
      partida.posicionesReveladasRonda.push(posicionElegida);
      return res.json({
        correcto: false,
        pista: `El carácter de la ${posicionElegida + 1}° posición es correcto.`,
        posicion: posicionElegida + 1,
        letra: intentoNormalizado[posicionElegida],
        intentosRonda: partida.intentosRondaActual,
        largoPalabra: palabra.length,
      });
    }

    return res.json({
      correcto: false,
      pista: 'Ningún carácter coincide en su posición.',
      intentosRonda: partida.intentosRondaActual,
      largoPalabra: palabra.length,
    });
});

function construirResumen(partida) {
  const { jugador1, jugador2, resultados } = partida;
  const totalIntentos1 = resultados[jugador1].intentosPorRonda.reduce((a, b) => a + b, 0);
  const totalIntentos2 = resultados[jugador2].intentosPorRonda.reduce((a, b) => a + b, 0);

  let ganador = null;
  if (totalIntentos1 < totalIntentos2) ganador = jugador1;
  else if (totalIntentos2 < totalIntentos1) ganador = jugador2;
  else {
    if (resultados[jugador1].tiempoTotalMs < resultados[jugador2].tiempoTotalMs) ganador = jugador1;
    else if (resultados[jugador2].tiempoTotalMs < resultados[jugador1].tiempoTotalMs) ganador = jugador2;
    else ganador = null; 
  }

  return {
    [jugador1]: {
      intentosPorRonda: resultados[jugador1].intentosPorRonda,
      totalIntentos: totalIntentos1,
      tiempoTotalMs: resultados[jugador1].tiempoTotalMs,
    },
    [jugador2]: {
      intentosPorRonda: resultados[jugador2].intentosPorRonda,
      totalIntentos: totalIntentos2,
      tiempoTotalMs: resultados[jugador2].tiempoTotalMs,
    },
    ganador,
    resultado: ganador ? 'gane' : 'empate',
  };
}

app.get('/game/history', async (req, res) => {
  const historial = await obtenerHistorial();
  res.json(historial);
});

inicializarDB().then(() => {
  app.listen(3000, () => {
    console.log('Servidor corriendo en http://localhost:3000');
  });
});
