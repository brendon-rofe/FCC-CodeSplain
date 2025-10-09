import "dotenv/config"
import express from "express"
import cors from "cors"
import rateLimit from "express-rate-limit"
import helmet from "helmet"

const app = express();
const PORT = 3000;

app.use(helmet())

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
}))

app.use(express.json({ limit: "10mb"}))

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: "Too many requests, please try again later.",
})

app.use(limiter)

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
