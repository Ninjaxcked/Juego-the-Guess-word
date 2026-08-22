const axios = require('axios');
const palabrasLocales = require('./palabras.json');

function esValida(palabra) {
  return typeof palabra === 'string' &&
         palabra.length >= 4 &&
         palabra.length <= 8 &&
         /^[a-zA-Záéíóúñ]+$/.test(palabra);
}

function palabraLocalAleatoria() {
  const candidatas = palabrasLocales.filter(esValida);
  return candidatas[Math.floor(Math.random() * candidatas.length)].toLowerCase();
}

async function obtenerPalabraSecreta() {
  try {
    const response = await axios.get(
      'https://palabras-aleatorias-public-api.herokuapp.com',
      { timeout: 2000 }
    );

    const palabra = response.data?.body?.Word?.toLowerCase();

    if (esValida(palabra)) {
      console.log(`Palabra obtenida de la API externa: ${palabra}`);
      return palabra;
    }

    console.log('Palabra de la API no cumple criterios, usando respaldo local.');
    return palabraLocalAleatoria();

  } catch (error) {
    console.log('API externa no disponible, usando respaldo local:', error.message);
    return palabraLocalAleatoria();
  }
}

module.exports = { obtenerPalabraSecreta };