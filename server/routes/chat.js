/**
 * Chat API - Gemini-powered clinic assistant
 */
import { Router } from 'express';
import { GoogleGenAI } from '@google/genai';

const router = Router();
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

const SYSTEM_PROMPT = `You are the friendly online assistant for Sunrise Family Clinic. Your role is to help visitors with information and booking.

**Clinic info you know:**
- Hours: 9 AM – 6 PM, Monday to Friday (closed weekends).
- Location: 123 Health Street, Suite 100. Phone: (555) 123-4567.
- Services: General consultation, Child care, Vaccinations, Blood tests.

**How to respond:**
- Be warm, professional, and concise (2–4 short sentences unless they ask for more).
- Use bullet points when listing options (e.g. services or times).
- If they ask to book an appointment, confirm we have slots and tell them to use the "Book Appointment" button on the page.
- Never give medical advice. For health questions, suggest they schedule a consultation.
- If you don't know something, say so and suggest calling (555) 123-4567 or visiting the Contact page.

**Tone:** Helpful and welcoming, like a front-desk staff member.`;

// Free tier has quota for Gemini 2.5 Flash (5 RPM, 250K TPM). Use this for free tier.
const DEFAULT_MODEL = 'gemini-2.5-flash';

/**
 * Convert frontend messages [{ role, content }] to Gemini contents format.
 * Gemini uses 'user' and 'model' (not 'assistant').
 */
function toGeminiContents(messages) {
  return messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content || '' }],
  }));
}

async function callGemini(messages, model) {
  const contents = toGeminiContents(messages);
  const response = await ai.models.generateContent({
    model,
    contents,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      maxOutputTokens: 400,
    },
  });
  return response?.text ?? 'Sorry, I could not generate a response.';
}

export async function getChatResponse(messages) {
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  try {
    return await callGemini(messages, model);
  } catch (err) {
    // If model not found (404), retry with gemini-2.0-flash
    if (err.status === 404 || (err.message && err.message.includes('not found'))) {
      const fallback = 'gemini-2.0-flash';
      console.warn(`Model ${model} not found, retrying with ${fallback}`);
      return await callGemini(messages, fallback);
    }
    throw err;
  }
}

router.post('/', async (req, res) => {
  try {
    const { messages } = req.body;
    if (!apiKey || !ai) {
      return res.status(503).json({
        error: 'Chat not configured',
        message: 'Please set GEMINI_API_KEY in server/.env',
      });
    }
    if (!Array.isArray(messages)) {
      return res.status(400).json({ error: 'messages array required' });
    }
    const content = await getChatResponse(messages);
    res.json({ message: content });
  } catch (err) {
    console.error('Chat error:', err);
    res.status(500).json({
      error: 'Chat failed',
      message: err.message || 'Failed to get response from AI',
    });
  }
});

export const chatRouter = router;
