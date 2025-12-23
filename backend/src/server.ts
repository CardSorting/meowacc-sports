import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import router from './routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Routes
app.use(router);

// Health check
app.get('/', (req, res) => {
    res.send('Meowacc Sports Backend is running.');
});

app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});

// Force keep-alive to prevent premature exit
// setInterval(() => { }, 1000);
