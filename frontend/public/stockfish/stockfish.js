// This is a placeholder for the actual stockfish.js library.
// You should replace this file and its WASM counterpart with the official
// stockfish.js files from https://github.com/official-stockfish/Stockfish/wiki/Stockfish.js

// This mock implementation simulates the UCI interface.
function Stockfish() {
  let onmessage = (event) => {};
  
  const postMessage = (message) => {
    console.log(`WORKER received: ${message}`);
    if (message === 'uci') {
      setTimeout(() => onmessage({ data: 'uciok' }), 100);
    } else if (message === 'isready') {
      setTimeout(() => onmessage({ data: 'readyok' }), 100);
    } else if (message.startsWith('position')) {
      // No direct response needed for position
    } else if (message.startsWith('go')) {
      setTimeout(() => {
        onmessage({ data: 'info depth 1 seldepth 1 multipv 1 score cp 11 nodes 10 nps 1000 tbhits 0 time 10 pv e2e4' });
        onmessage({ data: 'bestmove e2e4' });
      }, 500);
    }
  };

  return {
    postMessage,
    onmessage: (handler) => {
      onmessage = handler;
    },
  };
}

// Since this will be loaded in a worker, we might need to handle module exports differently.
// For a simple script, we can just make Stockfish a global in the worker context.
var STOCKFISH = Stockfish;
