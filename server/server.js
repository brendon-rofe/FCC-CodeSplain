import "dotenv/config"
import express from "express"
import cors from "cors"
import rateLimit from "express-rate-limit"
import helmet from "helmet"
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;
const ai = new GoogleGenAI({});

async function explainCode(code, language) {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `Explain briefly how the following code written in ${language} works, in simple terms: ` + code,
  });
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

app.post("/api/explain-code", async (req, res) => {
  try {
    const { code, language } = req.body;
    if (!code) {
      return res.status(400).json({ error: "Code is required" });
    }
    const result = await explainCode(code, language);
    if(!result) {
      return res.status(500).json({ error: "Failed to explain code" });
    }
    res.json({ result });
  } catch (err) {
    console.error("Code explain api error:", err);
    res.status(500).json({ error: "Internal server error", details: err.message }); 
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
