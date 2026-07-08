const express = require('express');
const cors = require('cors');
const pool = require('./conexion'); // Tu archivo de conexión a PostgreSQL

const app = express();

// Middlewares: Las reglas antes de procesar cualquier petición
app.use(cors()); 
app.use(express.json()); // Permite recibir la información desde Angular en formato JSON

// -----------------------------------------
// RUTAS DE LA API
// -----------------------------------------

// 1. Ruta de prueba
app.get('/prueba-db', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()'); 
        res.json({ 
            mensaje: '¡Conexión exitosa a PostgreSQL!', 
            hora_servidor: result.rows[0].now 
        });
    } catch (error) {
        console.error('Error en la conexión:', error);
        res.status(500).json({ error: 'No se pudo conectar a la Base de Datos' });
    }
});

// 2. Ruta para registrar un nuevo Socio
app.post('/api/registro', async (req, res) => {
    const { nombre, ap_p, correo, telefono, contrasena } = req.body;

    try {
        const result = await pool.query(
            `INSERT INTO SOCIO (nombre, ap_p, correo, telefono, contrasena, fecha_inscripcion, id_recep, estatus) 
             VALUES ($1, $2, $3, $4, $5, CURRENT_DATE, 1, 'ACTIVO') RETURNING *`,
            [nombre, ap_p, correo, telefono, contrasena]
        );

        res.json({ exito: true, mensaje: 'Socio registrado correctamente', socio: result.rows[0] });

    } catch (error) {
        console.error('Error al registrar socio:', error);
        if (error.code === '23505') { 
            return res.status(400).json({ exito: false, mensaje: 'El correo o teléfono ya está registrado' });
        }
        res.status(500).json({ exito: false, mensaje: 'Error interno del servidor' });
    }
});

// 3. Ruta para Iniciar Sesión (Login)
app.post('/api/login', async (req, res) => {
    const { correo, contrasena } = req.body;

    try {
        // Buscar en Recepcionista (Admin)
        const adminResult = await pool.query(
            'SELECT * FROM RECEPCIONISTA WHERE correo = $1 AND contrasena = $2',
            [correo, contrasena]
        );

        if (adminResult.rows.length > 0) {
            return res.json({ exito: true, rol: 'admin', usuario: adminResult.rows[0] });
        }

        // Buscar en Socio (Cliente)
        const socioResult = await pool.query(
            'SELECT * FROM SOCIO WHERE correo = $1 AND contrasena = $2',
            [correo, contrasena]
        );

        if (socioResult.rows.length > 0) {
            return res.json({ exito: true, rol: 'usuario', usuario: socioResult.rows[0] });
        }

        res.status(401).json({ exito: false, mensaje: 'Correo o contraseña incorrectos' });

    } catch (error) {
        console.error('Error en el login:', error);
        res.status(500).json({ exito: false, mensaje: 'Error interno del servidor' });
    }
});

// -----------------------------------------
// INICIAR EL SERVIDOR (¡Siempre hasta el final!)
// -----------------------------------------
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor de GymZink corriendo en http://localhost:${PORT}`);
});