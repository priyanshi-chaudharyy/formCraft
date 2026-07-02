const { GoogleGenerativeAI } = require("@google/generative-ai");

exports.generateFormAI = async (req, res) => {
  try {
    const { prompt } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ message: "Gemini API key is not configured" });
    }
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

    const systemPrompt = `You are an expert form designer. Your task is to generate a highly professional and comprehensive form based on the user's prompt.
You MUST respond with ONLY a valid JSON object. Do NOT include any markdown formatting, backticks, or explanation text.

CRITICAL JSON SCHEMA TO FOLLOW:
{
  "title": "A short, distinct title for the form (MAX 5 WORDS).",
  "description": "A brief, professional description of the form's purpose.",
  "insertIndex": "Optional. Top-level default index if all questions go to the same place.",
  "questions": [
    {
      "type": "MUST BE EXACTLY ONE OF: [SHORT_TEXT, LONG_TEXT, MULTIPLE_CHOICE, CHECKBOX, DROPDOWN, RATING, DATE, FILE_UPLOAD]",
      "label": "The actual question text (string)",
      "required": true or false (boolean),
      "options": ["Option 1", "Option 2"],
      "insertIndex": "Optional. EXACT integer array index. 'Top' or '1st'=0. '2nd'=1. 'Before 3rd' = 1 (because before 3rd is 2nd). 'After 3rd' = 3 (because after 3rd is 4th). Note: 0-indexed."
    }
  ]
}

EXAMPLE GOOD RESPONSE:
{
  "title": "Bake Sale Registration",
  "description": "Please register your baked goods and provide dietary information.",
  "insertIndex": 2,
  "questions": [ ... ]
}

RULES:
1. EXTREMELY STRICT: ONLY generate the exact questions requested by the user. If the user asks for 1 question, output EXACTLY 1 question. DO NOT add extra generic questions.
2. Carefully follow all instructions regarding which fields are required and what input types to use.
3. If asking for a rating, use the RATING type.
4. If asking a yes/no question, use MULTIPLE_CHOICE with options ["Yes", "No"].
5. Ensure options are realistic and comprehensive.

Topic to generate form for: "${prompt}"`;
    const modelsToTry = ["gemini-pro", "gemini-1.5-flash-latest", "gemini-1.5-pro-latest"];
    let text = null;
    let lastError = null;

    for (const modelName of modelsToTry) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(systemPrompt);
        const response = await result.response;
        text = response.text().trim();
        console.log(`Successfully generated using ${modelName}`);
        break; // Stop loop on success
      } catch (err) {
        console.warn(`Model ${modelName} failed (Quota/Error), falling back to next model...`);
        lastError = err;
      }
    }

    if (!text) {
      throw lastError || new Error("All AI models failed to generate content due to rate limits.");
    }
    
    // Strip markdown JSON block if the model included it
    if (text.startsWith("\`\`\`json")) {
      text = text.substring(7);
      if (text.endsWith("\`\`\`")) {
        text = text.substring(0, text.length - 3);
      }
    } else if (text.startsWith("\`\`\`")) {
      text = text.substring(3);
      if (text.endsWith("\`\`\`")) {
        text = text.substring(0, text.length - 3);
      }
    }
    
    const parsedData = JSON.parse(text.trim());
    res.json(parsedData);
  } catch (error) {
    console.error("AI Generation Error:", error);
    res.status(500).json({ message: "AI generation failed" });
  }
};
