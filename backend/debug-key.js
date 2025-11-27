require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function testModel() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  // We use the exact name we found in your list
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

  try {
    console.log("🤖 Asking Gemini 2.0 Flash to say hello...");
    const result = await model.generateContent("Say 'System Operational' if you can hear me.");
    const response = await result.response;
    console.log("✅ RESPONSE:", response.text());
  } catch (error) {
    console.error("❌ FAIL:", error.message);
  }
}

testModel();