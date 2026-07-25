const bcrypt = require('bcryptjs');

// Encriptamos la contraseña "12345"
const miHash = bcrypt.hashSync('12345', 10);

console.log('Tu hash listo para pgAdmin es:');
console.log(miHash);