const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs'); // Requerido para encriptar y comparar contraseñas
const pool = require('./conexion'); // Tu archivo de conexión a PostgreSQL

const app = express();

// Middlewares
app.use(cors()); 
app.use(express.json());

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

// 2. Ruta para registrar un nuevo Socio (CON ENCRIPTACIÓN)
app.post('/api/registro', async (req, res) => {
    const { nombre, ap_p, correo, telefono, contrasena } = req.body;

    try {
        // Encriptamos la contraseña antes de guardarla
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(contrasena, salt);

        const result = await pool.query(
            `INSERT INTO SOCIO (nombre, ap_p, correo, telefono, contrasena, fecha_inscripcion, id_recep, estatus) 
             VALUES ($1, $2, $3, $4, $5, CURRENT_DATE, 1, 'ACTIVO') RETURNING *`,
            [nombre, ap_p, correo, telefono, passwordHash]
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

// 3. Ruta para Iniciar Sesión (Login) CON VERIFICACIÓN DE HASH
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

        // Buscar en Socio (Cliente) CRUZANDO datos con Membresía
        const querySocio = `
            SELECT 
                s.*, 
                m.nombre AS nombre_membresia, 
                m.precio,
                m.descripcion
            FROM SOCIO s
            LEFT JOIN MEMBRESIA m ON s.id_membresia = m.id_membresia
            WHERE s.correo = $1
        `;
        
        const socioResult = await pool.query(querySocio, [correo]);

        if (socioResult.rows.length > 0) {
            const usuario = socioResult.rows[0];
            // Comparamos el texto plano con el hash de la base de datos
            const contraseñaValida = await bcrypt.compare(contrasena, usuario.contrasena);

            if (contraseñaValida) {
                return res.json({ exito: true, rol: 'usuario', usuario });
            }
        }

        res.status(401).json({ exito: false, mensaje: 'Correo o contraseña incorrectos' });

    } catch (error) {
        console.error('Error en el login:', error);
        res.status(500).json({ exito: false, mensaje: 'Error interno del servidor' });
    }
});

// 4. Ruta para cancelar la membresía
app.put('/api/membresia/cancelar', async (req, res) => {
    const { id_socio } = req.body;
    
    try {
        const query = 'UPDATE SOCIO SET renovacion_automatica = false WHERE id_socio = $1 RETURNING *';
        const result = await pool.query(query, [id_socio]);
        
        if (result.rowCount > 0) {
            res.json({ exito: true, mensaje: 'Membresía cancelada correctamente' });
        } else {
            res.status(404).json({ exito: false, mensaje: 'Socio no encontrado' });
        }
    } catch (error) {
        console.error('Error al cancelar la membresía:', error);
        res.status(500).json({ exito: false, mensaje: 'Error interno del servidor' });
    }
});
// Ruta para verificar y actualizar la racha del usuario al iniciar sesión o entrar al sistema
app.post('/api/usuario/verificar-racha', async (req, res) => {
    const { id_socio } = req.body;

    try {
        // Consultamos los datos actuales de racha del socio
        const socioQuery = `
            SELECT s.*, m.nombre AS nombre_membresia, m.precio, m.descripcion
            FROM SOCIO s
            LEFT JOIN MEMBRESIA m ON s.id_membresia = m.id_membresia
            WHERE s.id_socio = $1
        `;
        let result = await pool.query(socioQuery, [id_socio]);
        if (result.rows.length === 0) return res.status(404).json({ exito: false, mensaje: 'Socio no encontrado' });

        let usuario = result.rows[0];
        
        // Calculamos la diferencia de días entre hoy y su última conexión
        const queryDiff = `SELECT CURRENT_DATE - $1::date AS dias_perdidos`;
        const diffRes = await pool.query(queryDiff, [usuario.ultima_conexion]);
        const diasPerdidos = diffRes.rows[0].dias_perdidos;

        let rachaPerdidaModal = false;

        if (diasPerdidos === 1) {
            // Entró al día siguiente: Aumenta la racha en 1 y actualizamos la fecha
            const updateRacha = `UPDATE SOCIO SET racha = racha + 1, ultima_conexion = CURRENT_DATE WHERE id_socio = $1 RETURNING *`;
            const updateRes = await pool.query(updateRacha, [id_socio]);
            usuario = updateRes.rows[0];
        } else if (diasPerdidos >= 2) {
            // Pasaron 2 días o más: Perdió la racha. Activamos la bandera para mostrar el modal en Angular
            rachaPerdidaModal = true;
        } else {
            // Si entra el mismo día, solo devolvemos los datos actuales sin alterar nada
        }

        // Volvemos a hacer el SELECT con LEFT JOIN para asegurar que viajen todos los datos completos de membresía
        const finalRes = await pool.query(socioQuery, [id_socio]);

        res.json({ 
            exito: true, 
            rachaPerdida: rachaPerdidaModal, 
            usuario: finalRes.rows[0] 
        });

    } catch (error) {
        console.error('Error al verificar racha:', error);
        res.status(500).json({ exito: false, mensaje: 'Error en el servidor' });
    }
});

// Ruta para usar una recuperación de racha (gasta 1 plátano y restaura el número)
app.put('/api/usuario/usar-recuperacion', async (req, res) => {
    const { id_socio, racha_anterior } = req.body;

    try {
        const query = `
            UPDATE SOCIO 
            SET recuperaciones_disponibles = recuperaciones_disponibles - 1,
                racha = $1,
                ultima_conexion = CURRENT_DATE
            WHERE id_socio = $2 AND recuperaciones_disponibles > 0
            RETURNING *;
        `;
        const result = await pool.query(query, [racha_anterior, id_socio]);

        if (result.rowCount > 0) {
            const querySelect = `
                SELECT s.*, m.nombre AS nombre_membresia, m.precio, m.descripcion
                FROM SOCIO s
                LEFT JOIN MEMBRESIA m ON s.id_membresia = m.id_membresia
                WHERE s.id_socio = $1
            `;
            const finalRes = await pool.query(querySelect, [id_socio]);
            res.json({ exito: true, mensaje: 'Racha recuperada con éxito', socio: finalRes.rows[0] });
        } else {
            res.status(400).json({ exito: false, mensaje: 'No tienes recuperaciones disponibles' });
        }
    } catch (error) {
        console.error('Error al usar recuperación:', error);
        res.status(500).json({ exito: false, mensaje: 'Error en el servidor' });
    }
});

// Ruta para aceptar la pérdida de racha (reinicia el contador a 1 y actualiza la fecha a hoy)
app.put('/api/usuario/perder-racha', async (req, res) => {
    const { id_socio } = req.body;
    try {
        const query = `
            UPDATE SOCIO 
            SET racha = 1, ultima_conexion = CURRENT_DATE 
            WHERE id_socio = $1 
            RETURNING *;
        `;
        const result = await pool.query(query, [id_socio]);
        const querySelect = `
            SELECT s.*, m.nombre AS nombre_membresia, m.precio, m.descripcion
            FROM SOCIO s
            LEFT JOIN MEMBRESIA m ON s.id_membresia = m.id_membresia
            WHERE s.id_socio = $1
        `;
        const finalRes = await pool.query(querySelect, [id_socio]);
        res.json({ exito: true, socio: finalRes.rows[0] });
    } catch (error) {
        res.status(500).json({ exito: false, mensaje: 'Error al reiniciar racha' });
    }
});

// 5. Ruta para comprar/contratar una membresía
app.put('/api/membresia/contratar', async (req, res) => {
    const { id_socio, id_membresia } = req.body;

    try {
        const queryUpdate = `
            UPDATE SOCIO 
            SET 
                id_membresia = $1,
                renovacion_automatica = true,
                fecha_inicio_membresia = CURRENT_DATE,
                fecha_vencimiento = CURRENT_DATE + ((SELECT duracion_dias FROM MEMBRESIA WHERE id_membresia = $1) || ' days')::interval
            WHERE id_socio = $2 
            RETURNING *;
        `;
        await pool.query(queryUpdate, [id_membresia, id_socio]);

        const querySelect = `
            SELECT s.*, m.nombre AS nombre_membresia, m.precio, m.descripcion
            FROM SOCIO s
            LEFT JOIN MEMBRESIA m ON s.id_membresia = m.id_membresia
            WHERE s.id_socio = $1
        `;
        const resultadoFinal = await pool.query(querySelect, [id_socio]);

        if (resultadoFinal.rows.length > 0) {
            res.json({ exito: true, mensaje: 'Membresía activada correctamente', socio: resultadoFinal.rows[0] });
        } else {
            res.status(404).json({ exito: false, mensaje: 'Error al procesar la compra' });
        }
    } catch (error) {
        console.error('Error al contratar membresía:', error);
        res.status(500).json({ exito: false, mensaje: 'Error interno del servidor' });
    }
});

// A. Ruta para verificar la contraseña actual antes de abrir el modal (COMPARANDO HASH)
app.post('/api/usuario/verificar-contra', async (req, res) => {
    const { id_socio, contrasena_actual } = req.body;
    try {
        const result = await pool.query('SELECT contrasena FROM SOCIO WHERE id_socio = $1', [id_socio]);
        
        if (result.rows.length > 0) {
            const match = await bcrypt.compare(contrasena_actual, result.rows[0].contrasena);
            if (match) {
                return res.json({ exito: true, mensaje: 'Contraseña correcta' });
            }
        }
        res.status(401).json({ exito: false, mensaje: 'La contraseña actual es incorrecta' });
    } catch (error) {
        console.error('Error al verificar contraseña:', error);
        res.status(500).json({ exito: false, mensaje: 'Error en el servidor' });
    }
});

// B. Ruta para actualizar los datos personales o la nueva contraseña (ENCRIPTADA)
app.put('/api/usuario/actualizar', async (req, res) => {
    const { id_socio, nombre, ap_p, telefono, nueva_contrasena } = req.body;
    try {
        let result;

        if (nueva_contrasena) {
            // Encriptamos la nueva contraseña antes de actualizarla en la BD
            const salt = await bcrypt.genSalt(10);
            const passwordHash = await bcrypt.hash(nueva_contrasena, salt);
            
            const query = `UPDATE SOCIO SET nombre = $1, ap_p = $2, telefono = $3, contrasena = $4 WHERE id_socio = $5 RETURNING *`;
            result = await pool.query(query, [nombre, ap_p, telefono, passwordHash, id_socio]);
        } else {
            const query = `UPDATE SOCIO SET nombre = $1, ap_p = $2, telefono = $3 WHERE id_socio = $4 RETURNING *`;
            result = await pool.query(query, [nombre, ap_p, telefono, id_socio]);
        }

        if (result.rowCount > 0) {
            // Consultamos de nuevo cruzando con membresía para refrescar los datos devueltos
            const querySelect = `
                SELECT s.*, m.nombre AS nombre_membresia, m.precio, m.descripcion
                FROM SOCIO s
                LEFT JOIN MEMBRESIA m ON s.id_membresia = m.id_membresia
                WHERE s.id_socio = $1
            `;
            const finalRes = await pool.query(querySelect, [id_socio]);

            res.json({ exito: true, mensaje: 'Datos actualizados correctamente', socio: finalRes.rows[0] });
        } else {
            res.status(404).json({ exito: false, mensaje: 'Socio no encontrado' });
        }
    } catch (error) {
        console.error('Error al actualizar datos:', error);
        res.status(500).json({ exito: false, mensaje: 'Error al actualizar' });
    }
});

// -----------------------------------------
// INICIAR EL SERVIDOR
// -----------------------------------------
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor de GymZink corriendo en http://localhost:${PORT}`);
});