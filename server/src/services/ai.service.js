const OpenAI = require("openai");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const env = require("../config/env");

const fallbackIntent = (prompt) => ({
  searchQuery: prompt,
  genres: [],
  mood: "",
  explanation: "Fallback parser used because no AI provider is configured."
});

const parseMoviePrompt = async (prompt) => {
  const systemPrompt =
    "Return JSON only with keys searchQuery, genres, mood, explanation. Convert the user's natural language movie request into a short TMDB search phrase.";

  if (env.AI_PROVIDER === "gemini" && env.GEMINI_API_KEY) {
    const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(`${systemPrompt}\nUser: ${prompt}`);
    return JSON.parse(result.response.text());
  }

  if (env.OPENAI_API_KEY) {
    const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.2,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" }
    });

    return JSON.parse(response.choices[0].message.content);
  }

  return fallbackIntent(prompt);
};

module.exports = { parseMoviePrompt };
