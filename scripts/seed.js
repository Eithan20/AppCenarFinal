// Script de inicialización: crea un admin por defecto para poder entrar
// al sistema la primera vez. Ejecutar: node scripts/seed.js

const path = require('path');
const NODE_ENV = process.env.NODE_ENV || 'development';

if (NODE_ENV !== 'production') {
    require('dotenv').config({ path: path.join(__dirname, '..', `.env.${NODE_ENV}`) });
}

const mongoose = require('mongoose');
const Admin = require('../models/roles/Admin');
require('../models/roles'); // Registra discriminadores

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Conectado a MongoDB');
    } catch (error) {
        console.error('Error al conectar:', error.message);
        process.exit(1);
    }
};

const seed = async () => {
    await connectDB();

    const exists = await Admin.findOne({ userName: 'admin' });
    if (exists) {
        console.log('Admin por defecto ya existe.');
        process.exit(0);
    }

    await Admin.create({
        firstName: 'Admin',
        lastName: 'Default',
        cedula: '00000000000',
        userName: 'admin',
        email: 'admin@appcenar.local',
        password: 'Admin123!', // Cambiar en producción
        phone: '000-000-0000',
        isActive: true,
        isEmailConfirmed: true,
        isDefaultAdmin: true
    });

    console.log('  Admin creado:');
    console.log('  Usuario: admin');
    console.log('  Contraseña: Admin123!');
    console.log('  CAMBIAR LA CONTRASEÑA EN PRODUCCIÓN');

    process.exit(0);
};

seed().catch((error) => {
    console.error('Error en seed:', error);
    process.exit(1);
});