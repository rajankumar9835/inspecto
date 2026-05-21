import dotenv from "dotenv";
dotenv.config();

import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export const analyzeImage = async (req, res) => {
  try {
    const { imageBase64 } = req.body;

    // ✅ Validation
    if (!imageBase64) {
      return res.status(400).json({ error: "No image provided" });
    }

    // ✅ FIXED MODEL NAME
    const model = genAI.getGenerativeModel({
      model: "gemini-3-flash-preview",
    });

    const prompt = `
You are a strict quality control AI for manufacturing.

Analyze the provided image of a product for any visual defects, including:
- scratches
- dents
- missing components
- structural damage

Respond ONLY in valid JSON format with EXACT keys:
{
  "status": "Pass" or "Fail",
  "confidence": "percentage like 97.3%",
  "details": "1 short sentence"
}
`;

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          mimeType: "image/jpeg",
          data: imageBase64,
        },
      },
    ]);

    // ✅ Clean response (Gemini sometimes wraps in ```json)
    let raw = result.response.text();
    raw = raw.replace(/```json|```/g, "").trim();

    console.log("Gemini raw response:", raw);

    // ✅ Safe parsing
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (parseError) {
      console.error("JSON parse error:", parseError);

      parsed = {
        status: "Fail",
        confidence: "0%",
        details: "AI response parsing failed",
      };
    }

    return res.json(parsed);

  } catch (err) {
    console.error("analyzeImage error:", err);

    return res.status(500).json({
      error: "Analysis failed",
      details: err.message,
    });
  }
};