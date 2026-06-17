import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialize Gemini client to prevent crash on startup if key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      throw new Error("GEMINI_API_KEY environment variable is not configured yet. Set it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// 1. API: AI assistant chat endpoint
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { message, history, stateContext } = req.body;
    
    let client: GoogleGenAI;
    try {
      client = getGeminiClient();
    } catch (err: any) {
      // Graceful fallback for demo when API key is not yet set
      console.warn("Gemini is not configured. Falling back to simulated assistant response.");
      return res.json({
        text: `💡 **EcoSync Offline Advisor:**\n\nI noticed you haven't configured a real Gemini API Key in **Settings > Secrets** yet, but I can still help you simulate responses! \n\n*Your current state check:* You are using **${stateContext?.gridStandard || "standard"}** grid settings, and drawing **${stateContext?.energyToday || 0} kWh** today.\n\nTo optimize, I recommend scheduling your heavy-draw appliances (like the laundry machine or EV charger) during off-peak hours (11 PM - 5 AM). Adjusting HVAC temperature setpoint by even +2°F in summer can reduce cooling costs by up to 8%!`,
        isOfflineFallback: true
      });
    }

    const systemInstruction = `You are the EcoSync AI Smart Energy & Resource Organizer. Your job is to analyze the user's home resource state, provide professional conservation recommendations, and help formulate schedules.
Current Home State Context:
- Cumulative Energy Used Today: ${stateContext?.energyToday || 12.4} kWh
- Cumulative Water Used Today: ${stateContext?.waterToday || 240} Liters
- Estimated Monthly Savings: $${stateContext?.estimatedSavings || "42.00"}
- Active Grid Standards: ${stateContext?.gridStandard || "Northern European"}
- Active devices and automations are configured in their control panels.

Analyze or reply directly in a helpful, conversational, expert, yet conversational tone. Use rich Markdown elements (like bullet points, bold text). If the user asks you to write, build, or suggest a new automation, output a clear, structured list of rules. Keep your response brief and to the point (under 200 words).`;

    // Reconstruct conversation history for chat parameter compatibility
    const contents = history ? history.map((h: any) => ({
      role: h.sender === "user" ? "user" : "model",
      parts: [{ text: h.text }]
    })) : [];

    // Append the active message
    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: error.message || "An error occurred with the AI assistant." });
  }
});

// 2. API: Dynamic smart tips generation
app.post("/api/gemini/tip", async (req, res) => {
  try {
    const { stateContext } = req.body;
    let client: GoogleGenAI;
    try {
      client = getGeminiClient();
    } catch (err: any) {
      return res.json({
        tip: "Your hot water usage peaks between 7 AM and 8 AM. Shifting your dishwasher cycle to 11 PM could save you $14.50/month on off-peak rates.",
        title: "Smart Optimization Tip",
        isOfflineFallback: true
      });
    }

    const stateDesc = JSON.stringify(stateContext || {});
    const prompt = `Based on the following instant state of home utilities, generate a highly valuable, specific, and actionable energy/water efficiency tip for the EcoSync Dashboard. It should be exact, suggesting exact dollar amounts or hour shifts!
    State: ${stateDesc}
    Return the tip, along with a creative heading (e.g. "Smart Optimization Tip", "HVAC Savings Opportunity", "Hydration Alert").
    Keep it extremely concise (1-2 sentences maximum).`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an energy optimization microservice. Return your output strictly in the following JSON format: { \"title\": \"Creative Title Here\", \"tip\": \"Highly specific action step with numbers and hours here.\" }",
        responseMimeType: "application/json",
      },
    });

    try {
      const parsed = JSON.parse(response.text || "{}");
      res.json(parsed);
    } catch {
      res.json({
        title: "Weekly Insight Summary",
        tip: response.text || "Consolidate dishwasher cycles after 10 PM to capture lower regional tier rates."
      });
    }
  } catch (error: any) {
    console.error("Tip API error:", error);
    res.json({
      title: "Smart Optimization Tip",
      tip: "Your hot water usage peaks between 7 AM and 8 AM. Shifting your dishwasher cycle to 11 PM could save you $14.50/month on off-peak rates."
    });
  }
});

// Configure Vite middleware or Static files depending on mode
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
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`EcoSync fullstack server running on http://0.0.0.0:${PORT}`);
  });
}

initServer().catch((err) => {
  console.error("Failed to start EcoSync server:", err);
});
