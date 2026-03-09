const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Ortam değişkenlerini yükle
dotenv.config();

// MongoDB bağlantısı
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Rotalar
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/tasks', require('./routes/taskRoutes'));

// Ana rota
app.get('/', (req, res) => {
    res.json({ message: 'Task Manager API çalışıyor 🚀' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 Sunucu ${PORT} portunda çalışıyor`);
});
