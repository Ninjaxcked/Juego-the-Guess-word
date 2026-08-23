const axios = require('axios');
const palabrasLocales = require('./palabras.json');

function esValida(palabra) {
  return typeof palabra === 'string' &&
         palabra.length >= 4 &&
         palabra.length <= 8 &&
         /^[a-zA-Záéíóúñ]+$/.test(palabra);
}

function obtenerPalabraSecreta() {
  const candidatas = palabrasLocales.filter(esValida);

  if (candidatas.length === 0) {
    throw new Error('No hay palabras válidas en el diccionario local');
  }

  const palabra = candidatas[Math.floor(Math.random() * candidatas.length)].toLowerCase();
  //console.log(`Palabra secreta seleccionada: ${palabra}`);
  return palabra;
}

module.exports = { obtenerPalabraSecreta };