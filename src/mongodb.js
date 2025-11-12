/* const dotenv = require('dotenv');
dotenv.config(); */
process.loadEnvFile()
const { MongoClient } = require('mongodb');

const client = new MongoClient(process.env.MONGODB_URI);

async function connect() {
  try {
    await client.connect();
    console.log('Conectado a MongoDB ');
    return client;
  } catch (err) {
    console.log('Error al conectarse a la BD:', err);
  }
}

async function disconnect() {
  try {
    await client.close();
    console.log('Conexion cerrada a MongoDB');
  } catch (err) {
    console.log('Error al cerrar la conexión a la BD:', err);
  }
}

module.exports = { connect, disconnect };