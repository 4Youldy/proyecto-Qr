// backend/routes/accesos.js
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Acceso = require('../models/Acceso');
const Dispositivo = require('../models/dispositivo');

// ==========================================================
// RUTA: ESCANEAR CÓDIGO QR (Entrada / Salida Automática)
// URL COMPLETA: http://localhost:3000/api/accesos/escanear
// ==========================================================
router.post('/accesos/escanear', async (req, res) => {
    try {
        const { codigoQR, vigilanteId } = req.body;

        // 1. Validaciones básicas de datos de entrada
        if (!codigoQR || !vigilanteId) {
            return res.status(400).json({
                error: true,
                mensaje: "Faltan datos requeridos (codigoQR o vigilanteId)."
            });
        }

        if (!mongoose.Types.ObjectId.isValid(vigilanteId)) {
            return res.status(400).json({
                error: true,
                mensaje: "El ID del vigilante no es válido."
            });
        }

        // 2. Buscar si el código QR escaneado pertenece a un dispositivo registrado
        // .populate('usuario') nos trae de una vez el nombre y correo del estudiante dueño
        const dispositivoEncontrado = await Dispositivo.findOne({ codigoQR }).populate('usuario');

        if (!dispositivoEncontrado) {
            return res.status(404).json({
                error: true,
                tipoAlerta: "invalido",
                mensaje: "❌ CÓDIGO INCORRECTO: Este código QR no pertenece a ningún dispositivo del sistema."
            });
        }

        // 3. LOGICA INTELIGENTE: Buscar si este dispositivo ya está dentro (Acceso 'activo')
        const accesoActivo = await Acceso.findOne({
            dispositivo: dispositivoEncontrado._id,
            estado: 'activo'
        });

        // --- CASO A: SI YA TIENE UN ACCESO ACTIVO ➡️ MARCAMOS SU SALIDA ---
        if (accesoActivo) {
            accesoActivo.fechaSalida = new Date();
            accesoActivo.vigilanteSalida = new mongoose.Types.ObjectId(vigilanteId);
            accesoActivo.estado = 'completado'; // Cerramos el ciclo de la bitácora

            await accesoActivo.save();

            return res.status(200).json({
                error: false,
                tipoAcceso: "SALIDA",
                mensaje: `🔴 SALIDA REGISTRADA: El equipo de ${dispositivoEncontrado.usuario.nombre} ha salido.`,
                datos: {
                    estudiante: dispositivoEncontrado.usuario.nombre,
                    equipo: `${dispositivoEncontrado.tipo.toUpperCase()} - ${dispositivoEncontrado.marca}`,
                    serial: dispositivoEncontrado.serialCompleto,
                    hora: accesoActivo.fechaSalida
                }
            });
        }

        // --- CASO B: NO TIENE ACCESOS ACTIVOS ➡️ REGISTRAMOS NUEVA ENTRADA ---
        const nuevoAcceso = new Acceso({
            dispositivo: dispositivoEncontrado._id,
            usuario: dispositivoEncontrado.usuario._id,
            vigilanteEntrada: new mongoose.Types.ObjectId(vigilanteId),
            fechaEntrada: new Date(),
            estado: 'activo'
        });

        await nuevoAcceso.save();

        return res.status(201).json({
            error: false,
            tipoAcceso: "ENTRADA",
            mensaje: `🟢 ENTRADA REGISTRADA: Ingreso autorizado para ${dispositivoEncontrado.usuario.nombre}.`,
            datos: {
                estudiante: dispositivoEncontrado.usuario.nombre,
                equipo: `${dispositivoEncontrado.tipo.toUpperCase()} - ${dispositivoEncontrado.marca}`,
                serial: dispositivoEncontrado.serialCompleto,
                hora: nuevoAcceso.fechaEntrada
            }
        });

    } catch (error) {
        console.error("❌ Error al escanear acceso:", error.message);
        return res.status(500).json({
            error: true,
            mensaje: "Error interno en el servidor al procesar el escaneo del QR.",
            detalles: error.message
        });
    }
});

module.exports = router;