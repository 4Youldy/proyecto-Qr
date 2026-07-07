const mongoose = require('mongoose');

const DispositivoSchema = new mongoose.Schema({
    tipo: {
        type: String,
        enum: ['portatil', 'celular'], // Solo permitirá estos dos tipos
        required: true
    },
    marca: {
        type: String,
        required: true
    },
    serialCompleto: {
        type: String,
        required: true,
        unique: true
    },
    ultimosCuatroSerial: {
        type: String,
        required: true
    },
    codigoQR: {
        type: String,
        required: true,
        unique: true
    },
    usuario: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },
    fechaRegistro: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Dispositivo', DispositivoSchema);