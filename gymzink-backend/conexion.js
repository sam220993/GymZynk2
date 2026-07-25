// Este código vive en el Backend (Ej. Node.js), NO en Angular
const { Pool } = require('pg');

// Aquí va la conexión real a tu base de datos PostgreSQL
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'GymZink',
  password: 'root',
  port: 5432,
});

pool.connect()
  .then(() => console.log('¡Conexión exitosa a la base de datos de GymZink!'))
  .catch(err => console.error('Error de conexión', err));

module.exports = pool;