const mongoose = require('mongoose');

async function connectDB() {
  try {
    const uri = process.env.MONGO_URI;
    if (!uri || typeof uri !== 'string') {
      console.error(
        'MONGO_URI não definida. Defina a variável de ambiente `MONGO_URI` com a connection string do MongoDB.',
      );
      process.exit(1);
    }

    await mongoose.connect(uri);

    console.log('MongoDB conectado');
  } catch (err) {
    console.error('Erro ao conectar ao MongoDB:', err.message);
    process.exit(1);
  }
}

module.exports = connectDB;
