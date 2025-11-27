import express, { Request, Response } from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';

// =================================================================
// TYPE DEFINITIONS
// =================================================================

interface UserProfile {
  goals: string[];
  tendencies: string[];
}

interface MoveRequestBody {
  fen: string;
  userProfile: UserProfile;
  bestMove: string;
  score: number;
}

interface GeminiMindResponse {
  content: string;
  insight: string;
  errorAnalysis: string;
  newTendency?: string;
}

// =================================================================
// GEMINI "TRINITY MIND" LOGIC
// =================================================================

async function getTrinityMindAnalysis(
  fen: string,
  score: number,
  userProfile: UserProfile,
  bestMove: string
): Promise<GeminiMindResponse> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is not set.');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const systemPrompt = `You are the Trinity Engine: Opponent (Voice), Coach (Insight), and Psychologist. 
  Based on the Board State (FEN), Stockfish's evaluation, my user profile, and the move Stockfish chose, generate a JSON response with the following structure:
  {
    "content": "A conversational opponent taunt or comment about the move.",
    "insight": "Technical coaching advice about the position or the chosen move.",
    "errorAnalysis": "Did Stockfish make a mistake from a human perspective? (e.g., 'Greed', 'Tunnel Vision', 'None').",
    "newTendency": "Based on the move, did you observe a new user habit? (e.g., 'prefers knight forks', 'avoids pawn pushes', 'none')."
  }
  
  Do not include any other text or formatting in your response other than the raw JSON.`;

  const prompt = `
  - Current FEN: ${fen}
  - Stockfish Eval (Centipawns): ${score}
  - Stockfish's Chosen Move: ${bestMove}
  - My User Profile:
    - Goals: ${userProfile.goals.join(', ')}
    - Tendencies: ${userProfile.tendencies.join(', ')}
  `;

  try {
    const result = await model.generateContent([systemPrompt, prompt]);
    const responseText = result.response.text();
    
    const cleanedJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsedResponse: GeminiMindResponse = JSON.parse(cleanedJson);
    
    return parsedResponse;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return {
      content: "...",
      insight: "Could not retrieve insight.",
      errorAnalysis: "Unknown",
    };
  }
}

// =================================================================
// EXPRESS ROUTE HANDLER
// =================================================================

const router = express.Router();

router.post('/', async (req: Request<{}, {}, MoveRequestBody>, res: Response<GeminiMindResponse | { error:string }>)=>{
  const { fen, userProfile, bestMove, score } = req.body;

  if (!fen || !userProfile || !bestMove || score === undefined) {
    return res.status(400).json({ error: 'FEN, userProfile, bestMove, and score are required.' });
  }

  try {
    const mindAnalysis = await getTrinityMindAnalysis(
      fen,
      score,
      userProfile,
      bestMove
    );

    res.status(200).json(mindAnalysis);

  } catch (error) {
    const message = error instanceof Error ? error.message : 'An unknown error occurred.';
    console.error('Error in /move endpoint:', message);
    res.status(500).json({ error: message });
  }
});

export { router as moveRouter };
