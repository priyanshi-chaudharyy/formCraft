const { GoogleGenerativeAI } = require("@google/generative-ai");

exports.generateFormAI = async (req, res) => {
  try {
    const { prompt } = req.body;

    // AI Form Generation is a Pro-only feature
    if (req.user.plan !== "PRO") {
      return res.status(403).json({ message: "AI Form Generation is a Pro feature. Upgrade to Pro to use this." });
    }
    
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
    const modelsToTry = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-2.0-flash-lite"];
    let text = null;
    let lastError = null;
    let isQuotaError = false;

    for (const modelName of modelsToTry) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(systemPrompt);
        const response = await result.response;
        text = response.text().trim();
        console.log(`Successfully generated using ${modelName}`);
        break;
      } catch (err) {
        console.warn(`Model ${modelName} failed: ${err.status} ${err.statusText}`);
        lastError = err;
        if (err.status === 429) {
          isQuotaError = true;
        }
      }
    }

    if (!text) {
      if (isQuotaError) {
        return res.status(429).json({ 
          message: "AI quota limit reached. Please wait a few minutes and try again, or check your Gemini API billing at https://ai.google.dev/gemini-api/docs/rate-limits" 
        });
      }
      throw lastError || new Error("All AI models failed to generate content.");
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
