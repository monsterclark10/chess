// This is the Web Worker that runs the Stockfish engine.

// The actual stockfish.js script will be imported here.
// The placeholder creates a STOCKFISH global.
self.importScripts('./stockfish/stockfish.js');

let engine = null;

self.onmessage = function(event) {
  const message = event.data;
  console.log(`WORKER received command: ${message}`);

  if (message === 'init') {
    if (!engine) {
      // In the real stockfish.js, this might be asynchronous
      engine = STOCKFISH();
      engine.onmessage = (line) => {
        // Forward all messages from the engine to the main thread
        self.postMessage(line.data || line);
      };
      console.log("Stockfish engine initialized in worker.");
    }
  } else if (engine) {
    // Forward any other command to the Stockfish engine
    engine.postMessage(message);
  } else {
    console.error("Stockfish worker received command before initialization.");
  }
};
