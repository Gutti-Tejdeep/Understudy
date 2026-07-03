import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, Modality } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Helper to get Gemini AI instance safely
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in environment secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// -------------------------------------------------------------
// API Endpoints
// -------------------------------------------------------------

// 1. Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// 2. AI Scenario Custom Auto-Architect
app.post("/api/scenarios/auto-build", async (req, res) => {
  try {
    const { userBrief, category, difficulty } = req.body;
    if (!userBrief || typeof userBrief !== "string") {
      return res.status(400).json({ error: "Please provide a valid scenario description." });
    }

    const ai = getGeminiClient();
    const prompt = `You are an expert executive communication coach and scenario architect for high-stakes real-world roleplay rehearsal.
    A user wants to practice a specific upcoming difficult conversation.
    User Brief: "${userBrief}"
    Category Choice: "${category || 'Career & Salary'}"
    Desired Difficulty Level: "${difficulty || 'Defensive / Hostile'}"

    Generate a complete, deeply realistic roleplay persona specification. Choose an appropriate voice from ['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'].
    Select a realistic high-quality Unsplash portrait avatar URL appropriate for the role.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            name: { type: Type.STRING, description: "Full name of the counterpart person" },
            title: { type: Type.STRING, description: "Professional title or relationship role" },
            companyOrContext: { type: Type.STRING, description: "Organization name or situational context" },
            avatarUrl: { type: Type.STRING, description: "Unsplash photo image URL or standard avatar" },
            category: { type: Type.STRING },
            difficulty: { type: Type.STRING },
            voiceName: { type: Type.STRING, description: "Must be one of Puck, Charon, Kore, Fenrir, Zephyr" },
            voiceTone: { type: Type.STRING, description: "Brief description of speech cadence and emotional style" },
            summary: { type: Type.STRING, description: "2-3 sentence overview of the stakes and situation" },
            initialStance: { type: Type.STRING, description: "E.g. Skeptical & Guarded, Defensive & Aggressive, Cold & Analytical" },
            targetUserGoal: { type: Type.STRING, description: "Clear concrete objective the user is trying to achieve" },
            hiddenConcerns: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 hidden unsaid motivations, fears, or organizational pressures driving this counterpart"
            },
            suggestedOpeningLine: { type: Type.STRING, description: "Realistic opening prompt for the user to speak first" },
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3-4 topic tags"
            }
          },
          required: ["name", "title", "companyOrContext", "summary", "initialStance", "targetUserGoal", "hiddenConcerns", "suggestedOpeningLine", "voiceName"]
        }
      }
    });

    const scenarioData = JSON.parse(response.text || "{}");
    if (!scenarioData.avatarUrl) {
      scenarioData.avatarUrl = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80";
    }
    if (!scenarioData.id) {
      scenarioData.id = "custom-" + Date.now();
    }

    res.json(scenarioData);
  } catch (err: any) {
    console.error("Auto-build scenario error:", err);
    res.status(500).json({ error: err.message || "Failed to generate custom scenario." });
  }
});

// 3. AI Persona Conversation Turn (Roleplay Chat)
app.post("/api/roleplay/chat", async (req, res) => {
  try {
    const { persona, history, userMessage } = req.body;
    if (!persona || !userMessage) {
      return res.status(400).json({ error: "Missing persona or user message." });
    }

    const ai = getGeminiClient();

    const formattedHistory = (history || [])
      .map((m: any) => `${m.sender === 'user' ? 'USER' : persona.name.toUpperCase()}: ${m.text}`)
      .slice(-10) // Keep last 10 turns for sharp context
      .join("\n");

    const systemInstruction = `You are embodying the character "${persona.name}" (${persona.title} at ${persona.companyOrContext}).
This is an authentic high-stakes real-world roleplay rehearsal.
YOUR CHARACTER PROFILE:
- Speech/Personality Style: ${persona.voiceTone}
- Difficulty: ${persona.difficulty}
- Initial Stance: ${persona.initialStance}
- Hidden Internal Motivations & Fears: ${JSON.stringify(persona.hiddenConcerns)}
- Summary of Situation: ${persona.summary}

STRICT ROLEPLAY RULES:
1. Stay 100% in character as ${persona.name}. NEVER break character or sound like an AI assistant.
2. Respond naturally, concise, and conversational as a human in a high-stakes call (2-4 sentences max per spoken response).
3. Push back according to your difficulty level (${persona.difficulty}). If the user makes a vague statement, backed down too easily, or didn't provide evidence/value, respond with realistic resistance, skepticism, or counter-questions.
4. If the user uses a strong, well-anchored argument, acknowledges your pressure, or offers a creative win-win, allow your stance to gradually shift towards "Cautious", "Open", or "Convinced".
5. Provide your unsaid private internal thought in 'internalThought' (what you're secretly thinking but not saying aloud).
6. Provide current 'tensionScore' (0-100 where 100 is maximum conflict/defensiveness) and 'persuasionScore' (0-100 where 100 is full agreement).
7. Provide a 1-sentence 'tacticalFeedback' tip analyzing the user's move (e.g. "Good reframe on budget!", or "Warning: You backed down too fast without asking for concessions").`;

    const prompt = `RECENT TRANSCRIPT HISTORY:
${formattedHistory}

LATEST USER MESSAGE:
"${userMessage}"

Respond in JSON character output as ${persona.name}.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: { type: Type.STRING, description: "Spoken dialogue in character as persona (2-4 sentences max)" },
            internalThought: { type: Type.STRING, description: "Unsaid private internal reaction/thought" },
            tensionScore: { type: Type.NUMBER, description: "Current hostility/resistance 0-100" },
            persuasionScore: { type: Type.NUMBER, description: "Current willingness to agree 0-100" },
            stance: { type: Type.STRING, description: "One of: Hostile, Defensive, Skeptical, Cautious, Open, Convinced" },
            tacticalFeedback: { type: Type.STRING, description: "1-sentence executive coaching tip on user's last statement" },
            voiceToneHint: { type: Type.STRING, description: "E.g., Firm & skeptical, Hesitant, Calm" }
          },
          required: ["reply", "internalThought", "tensionScore", "persuasionScore", "stance", "tacticalFeedback"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    res.json(result);
  } catch (err: any) {
    console.error("Roleplay chat error:", err);
    res.status(500).json({ error: err.message || "Roleplay simulation failed." });
  }
});

// 4. Text-To-Speech Audio Generation Endpoint
app.post("/api/roleplay/tts", async (req, res) => {
  try {
    const { text, voiceName } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Text is required for TTS." });
    }

    const ai = getGeminiClient();
    const chosenVoice = voiceName || "Zephyr";

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: chosenVoice },
          },
        },
      },
    });

    const candidate = response.candidates?.[0];
    const audioData = candidate?.content?.parts?.[0]?.inlineData?.data;

    if (!audioData) {
      return res.status(500).json({ error: "No audio generated by TTS model." });
    }

    // Return base64 audio string
    res.json({ audioBase64: audioData, mimeType: "audio/wav" });
  } catch (err: any) {
    console.error("TTS generation error:", err);
    res.status(500).json({ error: err.message || "Failed to generate TTS audio." });
  }
});

// 5. Post-Conversation Diagnostic Engine & Feedback Report
app.post("/api/roleplay/feedback", async (req, res) => {
  try {
    const { persona, messages, durationSeconds } = req.body;
    if (!persona || !messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Missing session transcript data." });
    }

    const ai = getGeminiClient();

    const fullTranscript = messages
      .map((m: any, idx: number) => `[Turn ${idx + 1}] ${m.sender === 'user' ? 'USER' : persona.name}: "${m.text}" ${m.internalThought ? `(Persona Thought: "${m.internalThought}")` : ''}`)
      .join("\n");

    const prompt = `You are an elite executive communications coach analyzing a high-stakes conversation rehearsal.
PERSONA: ${persona.name} (${persona.title} at ${persona.companyOrContext})
TARGET USER GOAL: ${persona.targetUserGoal}
PERSONA HIDDEN CONCERNS: ${JSON.stringify(persona.hiddenConcerns)}
DURATION: ${Math.round((durationSeconds || 120) / 60)} minutes

FULL ROLEPLAY TRANSCRIPT:
${fullTranscript}

Generate a comprehensive, rigorous Yoodli-style & Character.AI-informed Post-Conversation Diagnostic Report in JSON.
Assess performance across 5 core dimensions (0-100 score each):
1. Composure (emotional regulation, non-defensiveness, tone stability)
2. Value Anchoring (clarity of demands, evidence, firm baselines)
3. Objection Handling (empathy + pivot technique)
4. Emotional Tact (relational awareness, active listening)
5. Assertiveness (holding boundaries without hostility)

Identify 3-5 specific key moments in the transcript with classifications: 'strong_move', 'missed_opportunity', or 'critical_misstep'. For each, provide the actual user quote, counterpart response, tactical analysis, and a superior rewritten "Reframe Script" turn.

Formulate a concise 4-point "Battle Card Summary" cheat sheet the user can keep in mind for their real conversation tomorrow.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: { type: Type.NUMBER, description: "0-100 overall readiness score" },
            grade: { type: Type.STRING, description: "E.g. A+, A, B+, B, C" },
            readinessStatus: { type: Type.STRING, description: "1 sentence readiness verdict" },
            executiveSummary: { type: Type.STRING, description: "Detailed 2-3 paragraph breakdown" },
            metrics: {
              type: Type.OBJECT,
              properties: {
                composure: { type: Type.NUMBER },
                valueAnchoring: { type: Type.NUMBER },
                objectionHandling: { type: Type.NUMBER },
                emotionalTact: { type: Type.NUMBER },
                assertiveness: { type: Type.NUMBER }
              },
              required: ["composure", "valueAnchoring", "objectionHandling", "emotionalTact", "assertiveness"]
            },
            counterpartRetrospective: {
              type: Type.OBJECT,
              properties: {
                initialPerception: { type: Type.STRING, description: "How counterpart felt at start" },
                turningPoint: { type: Type.STRING, description: "The single turn that changed their mind or locked them down" },
                finalImpression: { type: Type.STRING, description: "How counterpart felt by the end" },
                secretUnmetNeed: { type: Type.STRING, description: "The core worry the user needed to address" }
              },
              required: ["initialPerception", "turningPoint", "finalImpression", "secretUnmetNeed"]
            },
            keyMoments: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  turnIndex: { type: Type.NUMBER },
                  userSaid: { type: Type.STRING },
                  counterpartSaid: { type: Type.STRING },
                  analysis: { type: Type.STRING },
                  classification: { type: Type.STRING, description: "strong_move | missed_opportunity | critical_misstep" },
                  suggestedAlternative: { type: Type.STRING, description: "Superior reframe script" }
                },
                required: ["turnIndex", "userSaid", "counterpartSaid", "analysis", "classification", "suggestedAlternative"]
              }
            },
            actionableChecklist: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "4 concrete golden rules for the real conversation"
            },
            battleCardSummary: {
              type: Type.OBJECT,
              properties: {
                coreAnchor: { type: Type.STRING, description: "Your core value statement / demand anchor" },
                redLines: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "2 non-negotiables / boundaries"
                },
                pivotPhrases: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "3 go-to phrases when pushed back on"
                },
                mindsetTrigger: { type: Type.STRING, description: "Mindset anchor word or grounding phrase" }
              },
              required: ["coreAnchor", "redLines", "pivotPhrases", "mindsetTrigger"]
            }
          },
          required: ["overallScore", "grade", "readinessStatus", "executiveSummary", "metrics", "counterpartRetrospective", "keyMoments", "actionableChecklist", "battleCardSummary"]
        }
      }
    });

    const reportData = JSON.parse(response.text || "{}");
    reportData.id = "report-" + Date.now();
    reportData.sessionId = "session-" + Date.now();
    reportData.scenarioTitle = persona.name + " (" + persona.title + ")";
    reportData.counterpartName = persona.name;
    reportData.date = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    res.json(reportData);
  } catch (err: any) {
    console.error("Feedback generation error:", err);
    res.status(500).json({ error: err.message || "Failed to generate diagnostic report." });
  }
});

// -------------------------------------------------------------
// Vite Middleware / Static Files Setup
// -------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const isHmrDisabled = process.env.DISABLE_HMR === "true";
    const vite = await createViteServer({
      server: { 
        middlewareMode: true,
        hmr: isHmrDisabled ? false : undefined,
      },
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
    console.log(`[Understudy Server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
