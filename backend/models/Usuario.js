const mongoose = require('mongoose');

const UsuarioSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true,
        trim: true
    },
    correo: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    id_unico: {
        type: String,
        required: true,
        unique: true
    },
    rol: {
        type: String,
        enum: ['estudiante', 'vigilante'],
        default: 'estudiante' // 👈 Por defecto, si no se envía clave, será estudiante
    }
}, { timestamps: true });

module.exports = mongoose.model('Usuario', UsuarioSchema);