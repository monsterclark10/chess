const { spawn } = require('child_process');

const stockfishPath = process.env.STOCKFISH_PATH || 'C:\\Users\\raven\\Desktop\\Cstockfish\\stockfish.exe';
console.log('Using STOCKFISH_PATH:', stockfishPath);

const engine = spawn(stockfishPath, [], { stdio: ['pipe', 'pipe', 'pipe'] });

engine.stdout.on('data', (chunk) => {
  const lines = String(chunk).split(/\r?\n/).filter(Boolean);
  for (const line of lines) {
    console.log('[STOCKFISH]', line);
    if (line.startsWith('bestmove')) {
      console.log('Received bestmove -> exiting');
      try { engine.kill(); } catch (e) {}
      process.exit(0);
    }
  }
});

engine.stderr.on('data', (c) => console.error('[ERR]', String(c)));
engine.on('error', (err) => { console.error('Engine error', err); process.exit(2); });

// basic sequence to get an answer on startpos
engine.stdin.write('uci\n');
setTimeout(() => engine.stdin.write('isready\n'), 200);
setTimeout(() => engine.stdin.write('position startpos\n'), 500);
setTimeout(() => engine.stdin.write('setoption name MultiPV value 3\n'), 700);
setTimeout(() => engine.stdin.write('go depth 10\n'), 900);

// safety timeout
setTimeout(() => { console.error('Test timed out'); try { engine.kill(); } catch (e) {} ; process.exit(3); }, 30000);
