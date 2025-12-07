import dotenv from 'dotenv';

if(process.env.NODE_ENV !== 'production') {
    dotenv.config();
}
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';

import bookingRoutes from './routes/bookings.js';
import weatherRoutes from './routes/weather.js';
import chatRoutes from './routes/chat.js';

const app = express();

const PORT = process.env.PORT || 8000;


app.use(cors({
    origin : ["http://localhost:3000","http://localhost:5173", process.env.FRONTEND_URL],
    methods : ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/bookings', bookingRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/chat', chatRoutes);

app.get('/', (req, res) => {
    res.json({ 
        message: 'Restaurant Booking Voice Agent API', 
        status: 'ok',
        endpoints: {
            bookings: '/api/bookings',
            weather: '/api/weather?date=YYYY-MM-DD&location=City',
            chat: '/api/chat'
        }
    });
});


const start = async() => {
    try {
        const connectionDb = await mongoose.connect(process.env.MONGO_URL);
        console.log(`MONGODB CONNECTED HOST: ${connectionDb.connection.host}`);

        app.listen(PORT, () => {
            console.log(`SERVER LISTENING ON PORT ${PORT}`);
        });
    } catch (err) {
        console.error('Failed to start server:', err);
        process.exit(1);
    }
};

start();