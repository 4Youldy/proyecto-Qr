// backend/server.js

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose'); 
const app = express();

app.use(cors());
app.use(express.json()); 

// Cadena de conexión a MongoDB Atlas
const MONGO_URI = 'mongodb+srv://usuario_portatiles:piCkh6fuWe5HegqE@cluster0.bqzzze1.mongodb.net/?appName=Cluster0'; 

mongoose.connect(MONGO_URI)
  .then(() => console.log('🍃 ¡Conectado con éxito a MongoDB Atlas (Nube)!'))
  .catch(err => console.error('❌ Error crítico al conectar a MongoDB Atlas:', err));

// 🔌 IMPORTACIÓN DE RUTAS
const dispositivosRoutes = require('./routes/dispositivos');
const accesosRoutes = require('./routes/accesos');
const usuariosRoutes = require('./routes/usuarios'); // 👈 ¡ESTA ERA LA QUE FALTABA!

// 🚀 ENLAZAR RUTAS AL PREFIJO /api
app.use('/api', dispositivosRoutes);
app.use('/api', accesosRoutes);
app.use('/api', usuariosRoutes); // 👈 ¡Y AQUÍ LA ENLAZAMOS!

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor backend corriendo en http://localhost:${PORT}`);
});