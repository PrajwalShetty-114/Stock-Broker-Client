// server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// --- Supported stocks and initial prices ---
const SUPPORTED = ['GOOG','TSLA','AMZN','META','NVDA'];
const currentPrices = {};
// seed starting prices (real values aren't needed; choose sensible seeds)
const initialSeeds = {
  GOOG: 135.50,
  TSLA: 240.00,
  AMZN: 110.20,
  META: 320.45,
  NVDA: 410.75
};
SUPPORTED.forEach(t => currentPrices[t] = initialSeeds[t] || 100.00);

// mapping ticker -> Set(socket.id)
const stockSubscribers = {};
SUPPORTED.forEach(t => stockSubscribers[t] = new Set());

// serve static UI
app.use(express.static('public'));

// WebSocket logic
io.on('connection', (socket) => {
  console.log('socket connected', socket.id);

  // attach simple data store on socket
  socket.data.email = null;
  socket.data.subscriptions = new Set();

  // send supported tickers and current prices
  socket.emit('supported', SUPPORTED);
  socket.emit('pricesSnapshot', currentPrices);

  // login event: { email }
  socket.on('login', ({ email }) => {
    socket.data.email = email;
    console.log(`socket ${socket.id} logged in as ${email}`);
    socket.emit('loginSuccess', { email });
  });

  // subscribe event: { ticker }
  socket.on('subscribe', ({ ticker }) => {
    if (!SUPPORTED.includes(ticker)) {
      socket.emit('errorMessage', `Ticker ${ticker} not supported`);
      return;
    }
    if (!socket.data.subscriptions.has(ticker)) {
      socket.data.subscriptions.add(ticker);
      stockSubscribers[ticker].add(socket.id);
    }
    // send immediate current price for the ticker
    socket.emit('priceUpdate', { ticker, price: currentPrices[ticker], ts: Date.now() });
    // confirm subscription
    socket.emit('subscribed', { ticker });
    console.log(`${socket.id} subscribed to ${ticker}`);
  });

  // unsubscribe event: { ticker }
  socket.on('unsubscribe', ({ ticker }) => {
    if (socket.data.subscriptions.has(ticker)) {
      socket.data.subscriptions.delete(ticker);
      stockSubscribers[ticker].delete(socket.id);
      socket.emit('unsubscribed', { ticker });
      console.log(`${socket.id} unsubscribed from ${ticker}`);
    }
  });

  socket.on('requestSnapshot', () => {
    socket.emit('pricesSnapshot', currentPrices);
  });

  socket.on('disconnect', () => {
    console.log('socket disconnected', socket.id);
    // cleanup subscriptions
    socket.data.subscriptions.forEach(t => stockSubscribers[t].delete(socket.id));
  });
});

// Price updater: every second, update each price randomly and send to subscribers
function randomPercentChange() {
  // small random percent between -1.5% and +1.5%
  return (Math.random() * 3 - 1.5) / 100;
}

setInterval(() => {
  // update all stocks and only emit to subscribers who are connected
  SUPPORTED.forEach(ticker => {
    const changePct = randomPercentChange();
    let oldPrice = currentPrices[ticker];
    let newPrice = oldPrice * (1 + changePct);
    // round to 2 decimals
    newPrice = Math.round(newPrice * 100) / 100;
    currentPrices[ticker] = newPrice;

    // emit to all subscribers
    const subs = stockSubscribers[ticker];
    if (subs.size === 0) return; // no one cares
    const payload = { ticker, price: newPrice, ts: Date.now(), changePct: Math.round(changePct*10000)/100 };
    subs.forEach(socketId => {
      const sock = io.sockets.sockets.get(socketId);
      if (sock && sock.connected) {
        sock.emit('priceUpdate', payload);
      } else {
        // cleanup if socket is gone
        subs.delete(socketId);
      }
    });
  });
}, 1000);

// start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
