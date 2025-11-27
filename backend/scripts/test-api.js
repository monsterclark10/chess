(async ()=>{
  const fetch = globalThis.fetch || (await import('node-fetch')).default;
  try {
    const res = await fetch('http://localhost:3001/move', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fen: 'startpos', userProfile: { goals: ['Improve tactics'], tendencies: ['impulsive'] } })
    });
    const text = await res.text();
    console.log('STATUS', res.status);
    try { console.log(JSON.parse(text)); } catch (e) { console.log(text); }
  } catch (err) {
    console.error('Request failed', err);
  }
})();
