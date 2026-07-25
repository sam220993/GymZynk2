const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs'); // ¡Faltaba importar bcryptjs aquí!
const pool = require('./conexion'); 

const app = express();

app.use(cors()); 
app.use(express.json()); 

// -----------------------------------------
// RUTAS DE LA API
// -----------------------------------------

// 1. Ruta de prueba
app.get('/prueba-db', async (req, res) => {
    // ... (esto se queda igual)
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
     // ... (esto se queda igual por ahora, aunque después también habrá que encriptar la contraseña al registrar)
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

// 3. Ruta para Iniciar Sesión (Login) CORREGIDA
app.post('/api/login', async (req, res) => {
    const { correo, contrasena } = req.body;

    try {
        // 1. Buscar en Recepcionista (Admin) SOLO POR CORREO
        const adminResult = await pool.query(
            'SELECT * FROM RECEPCIONISTA WHERE correo = $1',
            [correo]
        );

        if (adminResult.rows.length > 0) {
            const admin = adminResult.rows[0];
            // Comparar la contraseña escrita con el Hash de la BD
            const contraseñaValida = await bcrypt.compare(contrasena, admin.contrasena);
            
            if (contraseñaValida) {
                return res.json({ exito: true, rol: 'admin', usuario: admin });
            }
        }

        // 2. Buscar en Socio (Cliente) SOLO POR CORREO
        const socioResult = await pool.query(
            'SELECT * FROM SOCIO WHERE correo = $1',
            [correo]
        );

        if (socioResult.rows.length > 0) {
            const socio = socioResult.rows[0];
            const contraseñaValida = await bcrypt.compare(contrasena, socio.contrasena);

            if (contraseñaValida) {
                return res.json({ exito: true, rol: 'usuario', usuario: socio });
            }
        }

        // Si llega aquí, ni el correo ni la contraseña coincidieron
        res.status(401).json({ exito: false, mensaje: 'Correo o contraseña incorrectos' });

    } catch (error) {
        console.error('Error en el login:', error);
        res.status(500).json({ exito: false, mensaje: 'Error interno del servidor' });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor de GymZink corriendo en http://localhost:${PORT}`);
});