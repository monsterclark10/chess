require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function listModels() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    // Just try to list models directly via the API is cleaner, 
    // but this SDK doesn't always expose a clean list method easily in older versions.
    // Let's try a direct fetch to be 100% sure.
    
    console.log("Testing API Connection...");
    const result = await model.generateContent("Hello");
    console.log("SUCCESS! Model works.");
    console.log(result.response.text());
  } catch (error) {
    console.error("\n--- ERROR DETAILS ---");
    console.error("Message:", error.message);
    console.error("---------------------\n");
  }
}

listModels();