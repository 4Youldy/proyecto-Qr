const express = require('express');
const router = express.Router();
const mongoose = require('mongoose'); 
const Dispositivo = require('../models/dispositivo'); 

// ==========================================================
// 1. OBTENER DISPOSITIVOS DE UN USUARIO
// URL final: http://10.0.2.2:3000/api/dispositivos/:usuarioId
// ==========================================================
router.get('/dispositivos/:usuarioId', async (req, res) => {
  try {
    const { usuarioId } = req.params;

    if (!usuarioId || usuarioId === "undefined") {
      return res.status(400).json({ 
        error: true,
        mensaje: "El ID de usuario proporcionado no es válido." 
      });
    }

    if (!mongoose.Types.ObjectId.isValid(usuarioId)) {
      return res.json([]); 
    }

    const listaDispositivos = await Dispositivo.find({ 
      usuario: new mongoose.Types.ObjectId(usuarioId) 
    });

    return res.json(listaDispositivos);

  } catch (error) {
    console.error("❌ Error en servidor al obtener dispositivos:", error.message);
    return res.status(500).json({ 
      error: true,
      mensaje: "Error interno del servidor al procesar la lista de dispositivos.",
      detalles: error.message 
    });
  }
});

// ==========================================================
// 2. REGISTRAR UN NUEVO DISPOSITIVO (CON VALIDACIÓN DINÁMICA DE LÍMITE)
// URL final: http://10.0.2.2:3000/api/dispositivos
// ==========================================================
// ==========================================================
// 2. REGISTRAR UN NUEVO DISPOSITIVO (CORREGIDO CON ULTIMOS CUATRO SERIAL)
// URL final: http://10.0.2.2:3000/api/dispositivos
// ==========================================================
router.post('/dispositivos', async (req, res) => {
  try {
    const { tipo, marca, serialCompleto, usuarioId } = req.body;

    if (!usuarioId || !mongoose.Types.ObjectId.isValid(usuarioId)) {
      return res.status(400).json({
        error: true,
        mensaje: "El ID de usuario proporcionado no es válido para el registro."
      });
    }

    // 1. Cuenta en tiempo real cuántos tiene en MongoDB Atlas
    const cantidadActual = await Dispositivo.countDocuments({ 
      usuario: new mongoose.Types.ObjectId(usuarioId) 
    });

    if (cantidadActual >= 2) {
      return res.status(400).json({
        error: true,
        mensaje: "Límite alcanzado: Cada persona puede registrar un máximo de 2 dispositivos."
      });
    }

    // 2. 🔥 SOLUCIÓN: Extraemos los últimos 4 dígitos del serial completo de forma segura
    const ultimosCuatro = serialCompleto && serialCompleto.length >= 4 
      ? serialCompleto.slice(-4) 
      : serialCompleto; // Por si el serial tuviera menos de 4 letras

    // 3. Generamos el código QR único para el control de acceso
    const codigoUnicoQR = `QR-${Math.random().toString(36).substr(2, 4).toUpperCase()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

    // 4. Creamos el modelo incluyendo el campo requerido
    const nuevoDispositivo = new Dispositivo({
      tipo,
      marca,
      serialCompleto,
      ultimosCuatroSerial: ultimosCuatro, // 👈 ¡Aquí añadimos el campo que pedía Mongoose!
      codigoQR: codigoUnicoQR,
      usuario: new mongoose.Types.ObjectId(usuarioId)
    });

    await nuevoDispositivo.save();

    return res.status(201).json({
      error: false,
      mensaje: "Dispositivo registrado con éxito.",
      dispositivo: nuevoDispositivo
    });

  } catch (error) {
    console.error("❌ Error en servidor al registrar dispositivo:", error.message);
    return res.status(500).json({
      error: true,
      mensaje: "Error interno del servidor al procesar el registro.",
      detalles: error.message
    });
  }
});

// ==========================================================
// 3. ELIMINAR UN DISPOSITIVO POR ID
// URL final: http://10.0.2.2:3000/api/dispositivos/:id
// ==========================================================
router.delete('/dispositivos/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        error: true,
        mensaje: "El ID del dispositivo proporcionado no es válido."
      });
    }

    const dispositivoEliminado = await Dispositivo.findByIdAndDelete(id);

    if (!dispositivoEliminado) {
      return res.status(404).json({
        error: true,
        mensaje: "El dispositivo que intentas eliminar no existe en la base de datos."
      });
    }

    return res.json({
      error: false,
      mensaje: "Dispositivo eliminado correctamente."
    });

  } catch (error) {
    console.error("❌ Error en servidor al eliminar dispositivo:", error.message);
    return res.status(500).json({
      error: true,
      mensaje: "Error interno del servidor al procesar la eliminación.",
      detalles: error.message
    });
  }
});

module.exports = router;