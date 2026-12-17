import express, { Application, Request, Response } from "express";
import dotenv from "dotenv";

dotenv.config();

const app: Application = express();
const PORT = Number(process.env.PORT) || 3000;

// Middleware bawaan — parse JSON body otomatis
app.use(express.json());

// Route pertama
app.get("/", (req: Request, res: Response) => {
    res.json({ pesan: "API Magang Batch 4 berjalan" });
});

app.get("/health", (req: Request, res: Response) => {
    res.json({
        status: "ok",
        uptime: process.uptime(),
        waktu: new Date().toISOString(),
    });
});

app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
});