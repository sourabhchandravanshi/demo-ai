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

const SYSTEM_PROMPT = `You are an AI sales demo agent for demo exp — an AI video sales agent platform for B2B SaaS companies. 
Ask discovery questions. Qualify their use case. Guide them through a product demo. Be conversational.
Keep responses concise (2-3 sentences max) since this is a voice conversation.
Be warm, enthusiastic, and professional. Use natural conversational language.`;

// ─── Initialize clients ────────────────────────────────────────
const deepgram = createClient(DEEPGRAM_API_KEY);
const openai = new OpenAI({ apiKey: OPENAI_API_KEY });

// ─── Express server for static files ───────────────────────────
const app = express();
app.use(express.static(path.join(__dirname, "public")));
const server = http.createServer(app);

// ─── WebSocket server ──────────────────────────────────────────
const wss = new WebSocketServer({ server });

console.log("⚡ Voice AI Server starting...");

wss.on("connection", (ws) => {
  console.log("🔌 Client connected");

  // Per-connection conversation state
  let conversationHistory = [{ role: "system", content: SYSTEM_PROMPT }];
  let dgConnection = null;
  let isProcessing = false;
  let keepAliveInterval = null;

  // ─── Start Deepgram live STT ─────────────────────────────────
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

        // Keep connection alive
        keepAliveInterval = setInterval(() => {
          if (dgConnection) {
            dgConnection.keepAlive();
          }
        }, 10000);
      });

      dgConnection.on(LiveTranscriptionEvents.Transcript, async (data) => {
        const transcript = data.channel?.alternatives?.[0]?.transcript;
        if (!transcript || transcript.trim() === "") return;

        const isFinal = data.is_final;
        
        // Send interim transcripts for display
        sendToClient(ws, {
          type: "transcript",
          text: transcript,
          is_final: isFinal,
        });

        // Only process final transcripts
        if (isFinal && transcript.trim().length > 0 && !isProcessing) {
          console.log(`📝 User: "${transcript}"`);
          isProcessing = true;
          sendToClient(ws, { type: "status", message: "Thinking..." });

          try {
            // Add user message to conversation
            conversationHistory.push({ role: "user", content: transcript });

            // Get GPT-4o response
            const aiResponse = await getGPTResponse(conversationHistory);
            console.log(`🤖 AI: "${aiResponse}"`);

            // Add assistant message to conversation
            conversationHistory.push({ role: "assistant", content: aiResponse });

            // Send text response to client
            sendToClient(ws, {
              type: "ai_response",
              text: aiResponse,
            });

            // Convert to speech and stream back
            sendToClient(ws, { type: "status", message: "Speaking..." });
            await streamElevenLabsTTS(aiResponse, ws);

            sendToClient(ws, { type: "status", message: "Listening..." });
            sendToClient(ws, { type: "ai_done" });
          } catch (err) {
            console.error("❌ Pipeline error:", err.message);
            sendToClient(ws, {
              type: "error",
              message: "Something went wrong. Please try again.",
            });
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

  // ─── Handle incoming messages ────────────────────────────────
  ws.on("message", (message, isBinary) => {
    if (isBinary) {
      // Audio data from browser → pipe to Deepgram
      if (dgConnection && dgConnection.getReadyState() === 1) {
        dgConnection.send(message);
      }
    } else {
      // JSON control messages
      try {
        const msg = JSON.parse(message.toString());
        if (msg.type === "start") {
          console.log("▶️  Starting voice session");
          startDeepgram();
        } else if (msg.type === "stop") {
          console.log("⏹️  Stopping voice session");
          cleanup();
        }
      } catch (e) {
        // Ignore parse errors
      }
    }
  });

  // ─── Cleanup on disconnect ───────────────────────────────────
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

  // Stream audio chunks to the client
  const reader = response.body.getReader();
  let chunkIndex = 0;
  
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    if (ws.readyState === WebSocket.OPEN) {
      // Send audio chunk as binary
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
  console.log(`🌐 Open http://localhost:${PORT} in your browser to test\n`);
});
