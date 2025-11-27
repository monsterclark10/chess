import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = express.Router();

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

router.post('/', async (req, res) => {
    try {
        const { text, fen, userProfile } = req.body;

        // 1. Construct the "Trinity" Prompt
        const prompt = `
        You are the Trinity Chess Engine (Opponent + Coach).
        
        CONTEXT:
        User Message: "${text}"
        Board FEN: ${fen}
        User Goals: ${userProfile?.goals?.join(", ") || "None"}
        
        INSTRUCTIONS:
        - Respond to the user's message.
        - If they ask for advice, use the FEN to give a specific tip.
        - If they are just chatting, be the "Opponent" persona.
        
        OUTPUT JSON ONLY:
        {
            "content": "Your conversational response here.",
            "insight": "Your technical coaching tip here (or 'No specific tip' if not applicable)."
        }
        `;

        // 2. Call Gemini
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const textResponse = response.text();

        // 3. Parse JSON (Clean up markdown if Gemini adds it)
        const jsonString = textResponse.replace(/```json/g, '').replace(/```/g, '').trim();
        const jsonResponse = JSON.parse(jsonString);

        // 4. Send back to Frontend
        res.json(jsonResponse);

    } catch (error) {
        console.error("Chat Error:", error);
        res.status(500).json({ 
            content: "I am distracted. (Backend Error)", 
            insight: "Check server logs." 
        });
    }
});

export { router as chatRouter };