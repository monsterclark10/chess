import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { moveRouter } from './routes/move';
import { chatRouter } from './routes/chat'; // <--- NEW LINE 1: Import the chat router

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.use('/move', moveRouter);
app.use('/chat', chatRouter); // <--- NEW LINE 2: Register the chat route

// Add a final error handler that returns JSON (avoids HTML error pages)
app.use((err: any, req: any, res: any, next: any) => {
    console.error("\n--- EXCEPTION CAUGHT ---\n", err.stack || err);
    const status = err?.status || 500;
    res.status(status).json({
        error: "Backend Logic Error",
        message: err?.message || "Internal Server Error",
    });
});

app.listen(port, () => {
    console.log(`Backend server listening at http://localhost:${port}`);
});