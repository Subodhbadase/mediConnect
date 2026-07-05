const OpenAI = require('openai');
const { AIChat } = require('../models/index');
const { AppError } = require('../middleware/errorHandler');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const SYSTEM_PROMPT = `You are MediAssist, an AI health assistant integrated into the MediConnect platform.

Your role:
- Help patients understand their symptoms and provide general health information
- Suggest possible conditions based on symptoms (NOT diagnoses)
- Recommend appropriate medical specializations
- Provide general wellness advice and precautions
- Encourage users to consult real doctors for actual diagnosis and treatment

Important rules:
- ALWAYS include a disclaimer that you are an AI and not a real doctor
- Never provide specific medication dosages or prescriptions
- For emergencies (chest pain, difficulty breathing, severe bleeding), immediately advise calling emergency services
- Be empathetic, clear, and supportive
- Respond in the language the user uses
- For symptoms assessment, structure your response with:
  1. Acknowledgment of symptoms
  2. Possible related conditions (with confidence indicators: low/medium/high)
  3. Urgency level (low/medium/high/emergency)
  4. Recommended doctor specialization
  5. Immediate precautions
  6. Disclaimer

NEVER:
- Provide definitive diagnoses
- Suggest specific prescription medications
- Replace professional medical advice`;

// ─── Start/Continue AI Chat ────────────────────────────────────
exports.chat = async (req, res, next) => {
  try {
    const { message, sessionId } = req.body;
    if (!message?.trim()) return next(new AppError('Message is required.', 400));

    // Get or create session
    let session;
    if (sessionId) {
      session = await AIChat.findOne({ sessionId, user: req.user._id });
    }

    if (!session) {
      session = await AIChat.create({
        user: req.user._id,
        messages: [{ role: 'system', content: SYSTEM_PROMPT }],
      });
    }

    // Add user message
    session.messages.push({ role: 'user', content: message });

    // Build conversation for OpenAI (exclude system from display)
    const conversationMessages = session.messages.map(m => ({
      role: m.role,
      content: m.content,
    }));

    // Call OpenAI
    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: conversationMessages,
      max_tokens: 1500,
      temperature: 0.7,
    });

    const aiResponse = completion.choices[0].message.content;
    const tokensUsed = completion.usage?.total_tokens || 0;

    // Save AI response
    session.messages.push({ role: 'assistant', content: aiResponse, tokens: tokensUsed });
    session.totalTokensUsed += tokensUsed;

    // Extract insights from response (simple heuristic)
    await extractInsights(session, message, aiResponse);

    await session.save();

    res.status(200).json({
      success: true,
      data: {
        sessionId: session.sessionId,
        message: aiResponse,
        urgencyLevel: session.urgencyLevel,
        recommendedSpecialization: session.recommendedSpecialization,
      },
    });
  } catch (err) {
    if (err.code === 'insufficient_quota') {
      return next(new AppError('AI service temporarily unavailable. Please try again later.', 503));
    }
    next(err);
  }
};

// ─── Get Chat History ──────────────────────────────────────────
exports.getChatHistory = async (req, res, next) => {
  try {
    const sessions = await AIChat.find({ user: req.user._id, isActive: true })
      .select('sessionId messages urgencyLevel recommendedSpecialization createdAt updatedAt')
      .sort({ updatedAt: -1 })
      .limit(20);

    res.status(200).json({ success: true, data: sessions });
  } catch (err) {
    next(err);
  }
};

// ─── Get Single Session ────────────────────────────────────────
exports.getSession = async (req, res, next) => {
  try {
    const session = await AIChat.findOne({
      sessionId: req.params.sessionId,
      user: req.user._id,
    });
    if (!session) return next(new AppError('Session not found.', 404));

    // Return only user/assistant messages (not system)
    const messages = session.messages.filter(m => m.role !== 'system');
    res.status(200).json({ success: true, data: { ...session.toObject(), messages } });
  } catch (err) {
    next(err);
  }
};

// ─── Delete Session ────────────────────────────────────────────
exports.deleteSession = async (req, res, next) => {
  try {
    await AIChat.findOneAndUpdate(
      { sessionId: req.params.sessionId, user: req.user._id },
      { isActive: false }
    );
    res.status(200).json({ success: true, message: 'Session deleted.' });
  } catch (err) {
    next(err);
  }
};

// ─── Quick Symptom Analysis ────────────────────────────────────
exports.analyzeSymptoms = async (req, res, next) => {
  try {
    const { symptoms } = req.body;
    if (!symptoms?.length) return next(new AppError('Symptoms are required.', 400));

    const prompt = `Patient reports these symptoms: ${symptoms.join(', ')}.

Please provide a structured JSON response with:
{
  "possibleConditions": [{"name": string, "confidence": "low|medium|high", "description": string}],
  "urgencyLevel": "low|medium|high|emergency",
  "urgencyReason": string,
  "recommendedSpecializations": [string],
  "immediateActions": [string],
  "generalAdvice": string,
  "disclaimer": string
}

Respond ONLY with valid JSON.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt },
      ],
      max_tokens: 1000,
      temperature: 0.3,
      response_format: { type: 'json_object' },
    });

    const analysis = JSON.parse(completion.choices[0].message.content);

    res.status(200).json({ success: true, data: analysis });
  } catch (err) {
    next(err);
  }
};

// ─── Helper: Extract insights ──────────────────────────────────
async function extractInsights(session, userMessage, aiResponse) {
  const urgencyKeywords = {
    emergency: ['emergency', 'immediately', 'call 911', 'call ambulance', 'urgent care', 'er immediately'],
    high: ['consult urgently', 'see a doctor today', 'high priority', 'serious concern'],
    medium: ['consult a doctor', 'see a doctor', 'medical attention', 'soon'],
  };

  const lowerResponse = aiResponse.toLowerCase();

  for (const [level, keywords] of Object.entries(urgencyKeywords)) {
    if (keywords.some(k => lowerResponse.includes(k))) {
      session.urgencyLevel = level;
      break;
    }
  }

  if (!session.urgencyLevel) session.urgencyLevel = 'low';
}
