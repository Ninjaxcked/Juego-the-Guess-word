import axios from 'axios';

const API_URL = 'http://localhost:3000';

export async function iniciarPartida(nombreJugador1, nombreJugador2) {
  const { data } = await axios.post(`${API_URL}/game/start`, {
    nombreJugador1,
    nombreJugador2,
  });
  return data;
}

export async function enviarIntento(idPartida, intento) {
  const { data } = await axios.post(`${API_URL}/game/guess`, {
    idPartida,
    intento,
  });
  return data;
}

export async function obtenerHistorial() {
  const { data } = await axios.get(`${API_URL}/game/history`);
  return data;
}