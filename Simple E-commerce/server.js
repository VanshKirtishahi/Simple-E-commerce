require('dotenv').config();
const express = require('express');
const path = require('path');
const mongoose = require('mongoose');

const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const authRoutes = require('./routes/authRoutes');
const Product = require('./models/productModel');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Database Connection & Initial Seeding
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/simple-ecommerce')
    .then(async () => {
        console.log('Connected to MongoDB');
        
        // Seed default products if database is empty
        try {
            const count = await Product.countDocuments();
            if (count === 0) {
                await Product.insertMany([
                    { name: 'MacBook Pro', price: 109999, image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&auto=format&fit=crop&q=60', description: 'High-performance laptop for professionals with the latest M-series chip.' },
                    { name: 'Sony Wireless Headphones', price: 14999, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60', description: 'Industry-leading noise-cancelling over-ear headphones with 30-hour battery life.' },
                    { name: 'Mechanical Keyboard', price: 7499, image: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=500&auto=format&fit=crop&q=60', description: 'RGB mechanical keyboard with tactile switches for typing, coding, and gaming.' },
                    { name: '4K USB-C Monitor', price: 32500, image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&auto=format&fit=crop&q=60', description: '27-inch 4K UHD monitor with USB-C power delivery and sleek bezels.' }
                ]);
                console.log('Database seeded with initial products.');
            }
        } catch (error) {
            console.error('Error seeding database:', error);
        }
    })
    .catch((err) => console.error('MongoDB connection error:', err));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});