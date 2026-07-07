// backend/models/Acceso.js
const mongoose = require('mongoose');

const AccesoSchema = new mongoose.Schema({
    dispositivo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Dispositivo',
        required: true
    },
    usuario: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true // El estudiante dueño del equipo
    },
    vigilanteEntrada: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true // El vigilante que escaneó la entrada
    },
    vigilanteSalida: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        default: null // Se llena solo cuando el equipo sale
    },
    fechaEntrada: {
        type: Date,
        default: Date.now // Guarda automáticamente el momento exacto de entrada
    },
    fechaSalida: {
        type: Date,
        default: null // Se llena solo cuando el equipo sale
    },
    estado: {
        type: String,
        enum: ['activo', 'completado'],
        default: 'activo' // 'activo' = Está en el campus | 'completado' = Ya salió
    }
}, { timestamps: true }); // Nos da createdAt y updatedAt de forma automática

module.exports = mongoose.model('Acceso', AccesoSchema);