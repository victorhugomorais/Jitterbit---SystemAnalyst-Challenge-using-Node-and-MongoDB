require('dotenv').config();
const express = require('express');
const app = express();
const connectDB = require('./src/config/db');

// habilita uso de JSON no body
app.use(express.json());

// importa e usa rotas
const orderRoutes = require('./src/routes/orderRoutes');
app.use('/order', orderRoutes);

// inicia servidor
connectDB().then(() => {
  app.listen(3000, () => console.log('Server running on port 3000'));
});
