const { Low } = require('lowdb');
const { JSONFile } = require('lowdb/node');

const adapter = new JSONFile('db.json');
const db = new Low(adapter, { historial: [] });

async function inicializarDB() {
  await db.read();
  db.data ||= { historial: [] };
  await db.write();
}

async function guardarPartidaEnHistorial(entrada) {
  await db.read();
  db.data.historial.push(entrada);
  await db.write();
}

async function obtenerHistorial() {
  await db.read();
  return db.data.historial;
}

module.exports = { inicializarDB, guardarPartidaEnHistorial, obtenerHistorial };