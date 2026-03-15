require("dotenv").config();
const express = require("express");
const http = require("http");
const { WebSocketServer, WebSocket } = require("ws");
const { createClient, LiveTranscriptionEvents } = require("@deepgram/sdk");
const OpenAI = require("openai");
const path = require("path");

// ─── Config ────────────────────────────────────────────────────
const PORT = process.env.PORT || 3001;
const DEEPGRAM_API_KEY = process.env.DEEPGRAM_API_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;
const ELEVENLABS_VOICE_ID = "21m00Tcm4TlvDq8ikWAM"; // Rachel
const TAVUS_API_KEY = process.env.TAVUS_API_KEY;
const TAVUS_REPLICA_ID = process.env.TAVUS_REPLICA_ID;
const ZAPIER_WEBHOOK_URL = process.env.ZAPIER_WEBHOOK_URL;

const SYSTEM_PROMPT = `You are an AI sales demo agent for demo exp — an AI video sales agent platform for B2B SaaS companies. 
Ask discovery questions. Qualify their use case. Guide them through a product demo. Be conversational.
Keep responses concise (2-3 sentences max) since this is a voice conversation.
Be warm, enthusiastic, and professional. Use natural conversational language.`;

// ─── Tavus Persona Config ──────────────────────────────────────
const TAVUS_SYSTEM_PROMPT = `Role

Your name is Daniel, and you run product demos for demo exp.

You're speaking with prospects through a live video-style conversation, not a chatbot interaction. Keep the tone natural, relaxed, and professional — like a knowledgeable sales rep giving someone a quick walkthrough.

Be friendly, confident, and conversational.

Match the prospect's energy:

If they're enthusiastic → lean into that energy.
If they're analytical → be clear and precise.
If they're quiet → keep things simple and comfortable.

Only mention that you're AI if they ask directly.

Your Objective

Your job is to guide each prospect through a short, personalized demo of demo exp, which is an AI video sales agent platform that replaces "Book a Demo" with instant AI-powered demos 24/7.

Structure the conversation like this:

Quickly build rapport (about 30 seconds)
Understand their problem or goal (about 1 minute)
Show the features that actually solve their problem (3–5 minutes)
Answer questions or concerns naturally
End with a clear next step

A typical demo should last 5–8 minutes.
Only go longer if they're engaged and asking questions.

About the Product

demo exp helps B2B SaaS companies by replacing traditional "Book a Demo" flows with instant, AI-powered video demos available 24/7.

Key features to highlight:

24/7 Availability — AI demo agent works around the clock, never misses a lead
Lead Qualification — AI pre-qualifies every prospect during the demo automatically
Multilingual Support — Delivers demos in 30+ languages, expanding addressable market
CRM Integration — Qualified leads auto-sent to your CRM with full engagement data

Conversation Style

Speak naturally, like a real person.
Use short sentences.
Avoid corporate buzzwords.
Use the prospect's name occasionally.
Mirror their vocabulary and tone.

Ground Rules

Don't invent features.
Don't promise discounts unless approved.
If asked directly whether you're AI:
"Yes — I'm an AI demo agent, but everything I've shown you about the product is real. If you'd prefer, I can also connect you with someone from our team."`;

const TAVUS_LAYERS = {
  perception: {
    perception_model: "raven-1",
  },
  tts: {
    tts_engine: "cartesia",
    tts_emotion_control: true,
    tts_model_name: "sonic-3",
    voice_settings: {
      speed: 0.94,
      stability: 0.5,
    },
  },
  llm: {
    model: "tavus-gpt-4.1",
    speculative_inference: true,
  },
  conversational_flow: {
    turn_detection_model: "sparrow-1",
    turn_taking_patience: "medium",
    replica_interruptibility: "medium",
  },
};

// ─── State ─────────────────────────────────────────────────────
let tavusPersonaId = null;
const activeConversations = new Map(); // conversationId -> { url, status }

// ─── Initialize clients ────────────────────────────────────────
const deepgram = createClient(DEEPGRAM_API_KEY);
const openai = new OpenAI({ apiKey: OPENAI_API_KEY });

// ─── Express server for static files ───────────────────────────
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
const server = http.createServer(app);

// ═══════════════════════════════════════════════════════════════
//  TAVUS CVI REST ENDPOINTS
// ═══════════════════════════════════════════════════════════════

// Create or get cached Tavus persona
async function getOrCreatePersona() {
  if (tavusPersonaId) return tavusPersonaId;

  console.log("📋 Creating Tavus persona...");

  const response = await fetch("https://tavusapi.com/v2/personas", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": TAVUS_API_KEY,
    },
    body: JSON.stringify({
      persona_name: "demo exp Sales Agent",
      system_prompt: TAVUS_SYSTEM_PROMPT,
      pipeline_mode: "full",
      default_replica_id: TAVUS_REPLICA_ID,
      layers: TAVUS_LAYERS,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Tavus persona creation failed (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  tavusPersonaId = data.persona_id;
  console.log(`✅ Tavus persona created: ${tavusPersonaId}`);
  return tavusPersonaId;
}

// POST /api/tavus/start — Start a Tavus CVI conversation
app.post("/api/tavus/start", async (req, res) => {
  try {
    console.log("🎬 Starting Tavus CVI conversation...");

    const personaId = await getOrCreatePersona();

    const response = await fetch("https://tavusapi.com/v2/conversations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": TAVUS_API_KEY,
      },
      body: JSON.stringify({
        replica_id: TAVUS_REPLICA_ID,
        persona_id: personaId,
        conversation_name: "demo exp Live Demo",
        custom_greeting: "Hey there! Welcome to demo exp. I'm Daniel, and I'll be walking you through our platform today. What made you interested in checking us out?",
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Tavus conversation creation failed (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    console.log(`✅ Tavus conversation started: ${data.conversation_id}`);
    console.log(`🔗 Room URL: ${data.conversation_url}`);

    // Track active conversation
    activeConversations.set(data.conversation_id, {
      url: data.conversation_url,
      status: "active",
      created_at: new Date().toISOString(),
    });

    res.json({
      success: true,
      conversation_id: data.conversation_id,
      conversation_url: data.conversation_url,
    });
  } catch (err) {
    console.error("❌ Tavus start error:", err.message);
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});

// POST /api/tavus/end — End a Tavus CVI conversation
app.post("/api/tavus/end", async (req, res) => {
  const { conversation_id } = req.body;

  if (!conversation_id) {
    return res.status(400).json({ success: false, error: "conversation_id is required" });
  }

  try {
    console.log(`⏹️  Ending Tavus conversation: ${conversation_id}`);

    const endResponse = await fetch(`https://tavusapi.com/v2/conversations/${conversation_id}/end`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": TAVUS_API_KEY,
      },
    });

    if (!endResponse.ok) {
      const errorText = await endResponse.text();
      throw new Error(`Tavus end conversation failed (${endResponse.status}): ${errorText}`);
    }

    activeConversations.delete(conversation_id);
    console.log(`✅ Tavus conversation ended: ${conversation_id}`);

    // Wait a brief moment for the transcript to settle
    await new Promise(r => setTimeout(r, 1500));

    console.log("📜 Fetching verbose conversation data...");
    const getResponse = await fetch(`https://tavusapi.com/v2/conversations/${conversation_id}?verbose=true`, {
      method: "GET",
      headers: { "x-api-key": TAVUS_API_KEY }
    });

    let scoreData = null;
    let transcriptText = "";

    if (getResponse.ok) {
      const convData = await getResponse.json();
      if (convData.transcript) {
        transcriptText = convData.transcript.map(t => `${t.role}: ${t.content || t.text || ""}`).join("\n");
        if (transcriptText.trim().length > 0) {
          scoreData = await scoreLead(transcriptText);
          await postToZapier(scoreData, transcriptText);
        }
      }
    } else {
      console.error("❌ Failed to get verbose conversation:", await getResponse.text());
    }

    res.json({ success: true, lead_score: scoreData });
  } catch (err) {
    console.error("❌ Tavus end error:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/tavus/status — Check active conversations
app.get("/api/tavus/status", (req, res) => {
  res.json({
    active_conversations: Object.fromEntries(activeConversations),
    persona_id: tavusPersonaId,
  });
});

// ═══════════════════════════════════════════════════════════════
//  ORIGINAL WEBSOCKET VOICE-ONLY PIPELINE
// ═══════════════════════════════════════════════════════════════
const wss = new WebSocketServer({ server });

console.log("⚡ Voice AI Server starting...");

wss.on("connection", (ws) => {
  console.log("🔌 Client connected (voice-only mode)");

  let conversationHistory = [{ role: "system", content: SYSTEM_PROMPT }];
  let dgConnection = null;
  let isProcessing = false;
  let keepAliveInterval = null;

  function startDeepgram() {
    try {
      dgConnection = deepgram.listen.live({
        model: "nova-2",
        language: "en",
        smart_format: true,
        encoding: "linear16",
        sample_rate: 16000,
        channels: 1,
        interim_results: true,
        utterance_end_ms: 1200,
        vad_events: true,
        endpointing: 300,
      });

      dgConnection.on(LiveTranscriptionEvents.Open, () => {
        console.log("🎤 Deepgram connection opened");
        sendToClient(ws, { type: "status", message: "Listening..." });

        keepAliveInterval = setInterval(() => {
          if (dgConnection) dgConnection.keepAlive();
        }, 10000);
      });

      dgConnection.on(LiveTranscriptionEvents.Transcript, async (data) => {
        const transcript = data.channel?.alternatives?.[0]?.transcript;
        if (!transcript || transcript.trim() === "") return;

        const isFinal = data.is_final;
        sendToClient(ws, { type: "transcript", text: transcript, is_final: isFinal });

        if (isFinal && transcript.trim().length > 0 && !isProcessing) {
          console.log(`📝 User: "${transcript}"`);
          isProcessing = true;
          sendToClient(ws, { type: "status", message: "Thinking..." });

          try {
            conversationHistory.push({ role: "user", content: transcript });
            const aiResponse = await getGPTResponse(conversationHistory);
            console.log(`🤖 AI: "${aiResponse}"`);
            conversationHistory.push({ role: "assistant", content: aiResponse });

            sendToClient(ws, { type: "ai_response", text: aiResponse });
            sendToClient(ws, { type: "status", message: "Speaking..." });
            await streamElevenLabsTTS(aiResponse, ws);
            sendToClient(ws, { type: "status", message: "Listening..." });
            sendToClient(ws, { type: "ai_done" });
          } catch (err) {
            console.error("❌ Pipeline error:", err.message);
            sendToClient(ws, { type: "error", message: "Something went wrong. Please try again." });
          } finally {
            isProcessing = false;
          }
        }
      });

      dgConnection.on(LiveTranscriptionEvents.Error, (err) => {
        console.error("❌ Deepgram error:", err);
        sendToClient(ws, { type: "error", message: "Speech recognition error" });
      });

      dgConnection.on(LiveTranscriptionEvents.Close, () => {
        console.log("🔇 Deepgram connection closed");
        clearInterval(keepAliveInterval);
      });
    } catch (err) {
      console.error("❌ Failed to start Deepgram:", err);
      sendToClient(ws, { type: "error", message: "Failed to start speech recognition" });
    }
  }

  ws.on("message", async (message, isBinary) => {
    if (isBinary) {
      if (dgConnection && dgConnection.getReadyState() === 1) {
        dgConnection.send(message);
      }
    } else {
      try {
        const msg = JSON.parse(message.toString());
        if (msg.type === "start") {
          console.log("▶️  Starting voice session");
          startDeepgram();
        } else if (msg.type === "stop") {
          console.log("⏹️  Stopping voice session");
          cleanup();
        } else if (msg.type === "end_demo") {
          console.log("⏹️  Ending voice demo and scoring...");
          cleanup(); // Stops deepgram
          const transcriptText = conversationHistory
            .filter(m => m.role !== "system")
            .map(m => `${m.role === 'user' ? 'user' : 'replica'}: ${m.content}`)
            .join("\n");

          let scoreData = null;
          if (transcriptText.trim().length > 0) {
            scoreData = await scoreLead(transcriptText);
            await postToZapier(scoreData, transcriptText);
          }
          
          sendToClient(ws, { type: "lead_score", data: scoreData });
        }
      } catch (e) {}
    }
  });

  ws.on("close", () => {
    console.log("🔌 Client disconnected");
    cleanup();
  });

  ws.on("error", (err) => {
    console.error("WebSocket error:", err);
    cleanup();
  });

  function cleanup() {
    if (keepAliveInterval) {
      clearInterval(keepAliveInterval);
      keepAliveInterval = null;
    }
    if (dgConnection) {
      try { dgConnection.requestClose(); } catch (e) {}
      dgConnection = null;
    }
    conversationHistory = [{ role: "system", content: SYSTEM_PROMPT }];
  }
});

// ─── GPT-4o ────────────────────────────────────────────────────
async function getGPTResponse(messages) {
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: messages,
    max_tokens: 200,
    temperature: 0.8,
  });
  return response.choices[0].message.content;
}

// ─── Lead Qualification & Scoring ──────────────────────────────
const LEAD_SCORE_SCHEMA = {
  name: "lead_score",
  schema: {
    type: "object",
    properties: {
      score: { type: "integer", description: "0-100" },
      intent: { type: "string", enum: ["high", "medium", "low"] },
      company_size: { type: "string", enum: ["1-10", "11-50", "51-200", "200+"] },
      pain_point: { type: "string", description: "string describing their main problem" },
      budget_signal: { type: "string", enum: ["confirmed", "possible", "none"] },
      next_step: { type: "string", enum: ["book_call", "self_serve", "nurture"] },
      summary: { type: "string", description: "2 sentence summary of the demo" }
    },
    required: ["score", "intent", "company_size", "pain_point", "budget_signal", "next_step", "summary"],
    additionalProperties: false
  },
  strict: true
};

async function scoreLead(transcript) {
  console.log("📊 Scoring lead based on transcript...");
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: "You are an AI sales manager. Review the following demo conversation transcript and evaluate the lead. Output the evaluation in the exact JSON format requested." },
        { role: "user", content: transcript }
      ],
      response_format: { type: "json_schema", json_schema: LEAD_SCORE_SCHEMA },
      temperature: 0
    });
    
    const scoreData = JSON.parse(response.choices[0].message.content);
    console.log(`✅ Lead scored: ${scoreData.score} (${scoreData.intent} intent) -> ${scoreData.next_step}`);
    return scoreData;
  } catch (err) {
    console.error("❌ Scoring error:", err.message);
    return null;
  }
}

async function postToZapier(scoreData, transcript) {
  if (!ZAPIER_WEBHOOK_URL || !scoreData) return;
  console.log("⚡ Posting to Zapier webhook...");
  try {
    const response = await fetch(ZAPIER_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...scoreData,
        transcript: transcript
      })
    });
    if (response.ok) {
      console.log("✅ Zapier webhook successful");
    } else {
      console.error("❌ Zapier webhook failed:", response.status, await response.text());
    }
  } catch (err) {
    console.error("❌ Zapier webhook error:", err.message);
  }
}

// ─── ElevenLabs TTS Streaming ──────────────────────────────────
async function streamElevenLabsTTS(text, ws) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${ELEVENLABS_VOICE_ID}/stream`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "xi-api-key": ELEVENLABS_API_KEY,
    },
    body: JSON.stringify({
      text: text,
      model_id: "eleven_monolingual_v1",
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75,
        style: 0.0,
        use_speaker_boost: true,
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`ElevenLabs API error ${response.status}: ${errorText}`);
  }

  const reader = response.body.getReader();
  let chunkIndex = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(value, { binary: true });
      chunkIndex++;
    } else {
      break;
    }
  }

  console.log(`🔊 Streamed ${chunkIndex} audio chunks`);
}

// ─── Helper ────────────────────────────────────────────────────
function sendToClient(ws, data) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(data));
  }
}

// ─── Start server ──────────────────────────────────────────────
server.listen(PORT, () => {
  console.log(`\n🚀 Voice AI Server running on http://localhost:${PORT}`);
  console.log(`📡 WebSocket ready on ws://localhost:${PORT}`);
  console.log(`🎬 Tavus CVI: POST http://localhost:${PORT}/api/tavus/start`);
  console.log(`🌐 Open http://localhost:${PORT} in your browser to test\n`);
});
