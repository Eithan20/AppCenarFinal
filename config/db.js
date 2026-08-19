const mongoose = require('mongoose');

// Conexión directa a MongoDB. Toda la
// persistencia ocurre aquí mismo a través de Mongoose. La URI (y por tanto
// la base de datos) cambia según NODE_ENV (development/qa/production).
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log(`Conectado a MongoDB [${process.env.NODE_ENV || 'development'}]`);
    } catch (error) {
        console.error('Error al conectar a MongoDB:', error.message);
        process.exit(1);
    }
};

module.exports = connectDB;