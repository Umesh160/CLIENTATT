import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import connectDB from './config/db.js';
import clientRoutes from './routes/clientRoutes.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
await connectDB();

app.use(express.json());
app.use(cors());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', (req, res)=>{
    res.send('Server is alive!');
});

app.use('/api/clients', clientRoutes);




app.listen(PORT, ()=>{
    console.log(`Server is running on port: http://localhost:${PORT}`);
});