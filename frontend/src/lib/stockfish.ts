// src/lib/stockfish.ts

interface StockfishAnalysis {
  bestMove: string;
  score: number; // Centipawns
}

class StockfishService {
  private static instance: StockfishService;
  private worker: Worker;
  private isReady = false;
  private analysisResolver: ((analysis: StockfishAnalysis) => void) | null = null;
  private lastScore: number = 0;

  private constructor() {
    this.worker = new Worker('/stockfish/stockfish-worker.js');
    this.worker.onmessage = this.handleWorkerMessage.bind(this);
    this.worker.postMessage('init');
  }

  public static getInstance(): StockfishService {
    if (!StockfishService.instance) {
      StockfishService.instance = new StockfishService();
    }
    return StockfishService.instance;
  }

  private handleWorkerMessage(event: MessageEvent) {
    const message = event.data;
    console.log(`MAIN received: ${message}`);

    if (message === 'readyok') {
      this.isReady = true;
    } else if (message.startsWith('info')) {
      const scoreMatch = message.match(/score cp (\d+)/);
      if (scoreMatch) {
        this.lastScore = parseInt(scoreMatch[1], 10);
      }
    } else if (message.startsWith('bestmove')) {
      const bestMove = message.split(' ')[1];
      if (this.analysisResolver) {
        this.analysisResolver({ bestMove, score: this.lastScore });
        this.analysisResolver = null;
      }
    }
  }

  public getBestMove(fen: string, depth = 15): Promise<StockfishAnalysis> {
    return new Promise((resolve) => {
      if (!this.isReady) {
        // Wait until the engine is ready
        this.worker.postMessage('isready');
      }
      this.analysisResolver = resolve;
      this.worker.postMessage(`position fen ${fen}`);
      this.worker.postMessage(`go depth ${depth}`);
    });
  }
}

export const stockfishService = StockfishService.getInstance();