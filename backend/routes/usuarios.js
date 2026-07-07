const express = require('express');
const router = express.Router();
const Usuario = require('../models/Usuario');

// 🔑 LLAVE SECRETA CORPORATIVA PARA VIGILANTES
const CLAVE_SECRETA_VIGILANTE = 'VIGILANTE_2026_SECURE';

// Función auxiliar para generar 4 dígitos aleatorios en formato String (ej: "0742")
function generarIdCuatroDigitos() {
    return Math.floor(1000 + Math.random() * 9000).toString();
}

// RUTA: REGISTRAR UN NUEVO USUARIO (Soporta Estudiantes y Vigilantes corporativos)
// URL final: http://10.0.2.2:3000/api/usuarios/registrar
router.post('/registrar', async (req, res) => {
    try {
        // Añadimos 'codigoSeguridadVigilante' extraído del cuerpo de la petición
        const { nombre, correo, codigoSeguridadVigilante } = req.body;

        // Validar si el correo ya existe
        const existeCorreo = await Usuario.findOne({ correo });
        if (existeCorreo) {
            return res.status(400).json({ error: 'El correo electrónico ya está registrado.' });
        }

        // 🛡️ LÓGICA DE ROLES (Opción B)
        let rolAsignado = 'estudiante'; // Por defecto es estudiante

        // Si el usuario envía un código de seguridad, validamos si es el correcto para ser Vigilante
        if (codigoSeguridadVigilante) {
            if (codigoSeguridadVigilante === CLAVE_SECRETA_VIGILANTE) {
                rolAsignado = 'vigilante';
            } else {
                return res.status(401).json({ 
                    error: 'Código corporativo incorrecto. No se puede asignar el rol de vigilante.' 
                });
            }
        }

        // Generar un id_unico asegurándonos de que no exista en la BD (Bucle de seguridad)
        let idUnicoGenerado;
        let idExiste = true;

        while (idExiste) {
            idUnicoGenerado = generarIdCuatroDigitos();
            const existeId = await Usuario.findOne({ id_unico: idUnicoGenerado });
            if (!existeId) {
                idExiste = false; // Rompe el bucle si el ID está libre
            }
        }

        // Crear el usuario incluyendo el rol asignado dinámicamente
        const nuevoUsuario = new Usuario({
            nombre,
            correo,
            id_unico: idUnicoGenerado,
            rol: rolAsignado // 👈 ¡Aquí guardamos si es estudiante o vigilante!
        });

        await nuevoUsuario.save();
        res.status(201).json({
            mensaje: `Usuario creado exitosamente como ${rolAsignado}`,
            usuario: nuevoUsuario
        });

    } catch (error) {
        res.status(500).json({ error: 'Error en el servidor al crear usuario', detalle: error.message });
    }
});

// RUTA: OBTENER TODOS LOS USUARIOS (Útil para pruebas o paneles)
router.get('/', async (req, res) => {
    try {
        const usuarios = await Usuario.find();
        res.json(usuarios);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener usuarios' });
    }
});

module.exports = router;