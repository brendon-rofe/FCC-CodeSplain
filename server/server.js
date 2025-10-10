import "dotenv/config"
import express from "express"
import cors from "cors"
import rateLimit from "express-rate-limit"
import helmet from "helmet"
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;
const ai = new GoogleGenAI({});

async function main() {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: "Explain how AI works in a few words",
  });
  console.log(response.text);
  return response.text;
}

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

app.get("/api/test", async (req, res) => {
  const result = await main()
  return res.json({ result })
});

app.post("/api/explain-code", async (req, res) => {
  try {
    const { code, language } = req.body;
    if (!code) {
      return res.status(400).json({ error: "Code is required" });
    }
    return res.json({ code, language })
  } catch (err) {
    console.error("Code explain api error:", err);
    res.status(500).json({ error: "Internal server error", details: err.message }); 
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
