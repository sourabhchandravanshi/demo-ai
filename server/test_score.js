require("dotenv").config();
const OpenAI = require("openai");

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const ZAPIER_WEBHOOK_URL = process.env.ZAPIER_WEBHOOK_URL;
const openai = new OpenAI({ apiKey: OPENAI_API_KEY });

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

async function testScoring() {
  const dummyTranscript = `replica: Hi, I'm Daniel from demo exp. What brings you in today?
user: Hey, we're a SaaS startup with about 40 people. We're getting too many demo requests and our sales guys can't keep up.
replica: That's a great problem to have. Demo exp can pre-qualify and handle those demos 24/7. Do you have a budget allocated for a solution like this?
user: Yeah, we have budget ready right now if we can go live next week.
replica: Perfect. I'll send you a link to book a technical deep dive.`;

  console.log("📊 Scoring test transcript...");
  let scoreData = null;
  
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: "You are an AI sales manager. Review the following demo conversation transcript and evaluate the lead. Output the evaluation in the exact JSON format requested." },
        { role: "user", content: dummyTranscript }
      ],
      response_format: { type: "json_schema", json_schema: LEAD_SCORE_SCHEMA },
      temperature: 0
    });
    
    scoreData = JSON.parse(response.choices[0].message.content);
    console.log("✅ Lead scored:", scoreData);
  } catch (err) {
    console.error("❌ Scoring error:", err.message);
    return;
  }

  if (ZAPIER_WEBHOOK_URL && scoreData) {
    console.log("⚡ Posting to Zapier webhook...");
    try {
      const response = await fetch(ZAPIER_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...scoreData,
          transcript: dummyTranscript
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
}

testScoring();
