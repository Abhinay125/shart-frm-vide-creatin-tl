import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

let aiClient: GoogleGenAI | null = null;

// Lazy initialization of Gemini API client
function getAiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });
    }
  }
  return aiClient;
}

// REST APIs: Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "healthy",
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || "development",
    hasGeminiKey: !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY"
  });
});

// REST APIs: Extract transcripts & viral highlights using Gemini
app.post("/api/extract", async (req, res) => {
  const { title, sourceType, videoUrl } = req.body;

  if (!title) {
    return res.status(400).json({ error: "Missing required parameter 'title'." });
  }

  const ai = getAiClient();

  if (!ai) {
    // Elegant fallback data representation if API key is not configured in secrets panel
    console.log("GEMINI_API_KEY is not configured. Falling back to pre-rendered engine models.");
    return res.json({
      success: true,
      mode: "mock-fallback",
      project: {
        id: "proj-" + Date.now(),
        title: title || "New Reels Project",
        originalDuration: 120,
        sourceUrl: videoUrl,
        createdAt: new Date().toISOString(),
        status: "completed",
        timestamps: [
          {
            id: "ts-f1",
            startTime: 8,
            endTime: 38,
            label: "The Ultimate Success Rule",
            viralityScore: 95,
            reason: "Extreme speech velocity and strong vocal energy, suited excellently for TikTok reels hooks.",
            speaker: "Speaker 1",
            phrase: "If you cannot commit to doing the boring work every single day, you do not deserve the luxury of massive payouts."
          },
          {
            id: "ts-f2",
            startTime: 45,
            endTime: 85,
            label: "The Hard Habit Filter",
            viralityScore: 88,
            reason: "Answering critical life motivation fallacies with conversational flow and sound bite markers.",
            speaker: "Speaker 1",
            phrase: "Habits are not magic spells. They are consistent steps that slowly lower resistance."
          }
        ]
      }
    });
  }

  try {
    const prompt = `You are a professional video content editor and Reels virality strategist.
Based on the video stream title/context: "${title}", identify three high-engagement viral segment chunks.
Each segment must represent logical transition boundaries, questions answered, emotional hooks, or human speed peaks.

Provide the exact transcript you imagine maps to these slots.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["results"],
          properties: {
            results: {
              type: Type.ARRAY,
              description: "Array of detected micro-shorts segments",
              items: {
                type: Type.OBJECT,
                required: ["startTime", "endTime", "label", "viralityScore", "reason", "speaker", "phrase"],
                properties: {
                  startTime: { type: Type.INTEGER, description: "Start time of clip in seconds" },
                  endTime: { type: Type.INTEGER, description: "End time of clip in seconds" },
                  label: { type: Type.STRING, description: "Short title card for the chapter segment" },
                  viralityScore: { type: Type.INTEGER, description: "Virality scale from 0 to 100" },
                  reason: { type: Type.STRING, description: "Detailed strategy score reason targeting Instagram reels" },
                  speaker: { type: Type.STRING, description: "Identified speaker" },
                  phrase: { type: Type.STRING, description: "Spoken verbal caption line" }
                }
              }
            }
          }
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");

    return res.json({
      success: true,
      mode: "real-gemini",
      project: {
        id: "proj-" + Date.now(),
        title: title,
        originalDuration: 180,
        sourceUrl: videoUrl,
        createdAt: new Date().toISOString(),
        status: "completed",
        timestamps: parsedData.results || []
      }
    });

  } catch (error: any) {
    console.error("Gemini Extraction Error:", error);
    return res.status(500).json({ error: error.message });
  }
});

// Start listening or attach Vite Dev Middlewares
async function initServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    
    // Express v4 fallback SPA mapping
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server successfully bootlisted and running on port ${PORT}`);
  });
}

initServer();
