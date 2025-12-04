// script.js - client side
const socket = io();
let supported = [];
let myEmail = null;
const subscriptions = new Set();

const availableStocksDiv = document.getElementById('availableStocks');
const subscriptionsListDiv = document.getElementById('subscriptionsList');
const feedDiv = document.getElementById('feed');
const emailInput = document.getElementById('emailInput');
const loginBtn = document.getElementById('loginBtn');
const loggedInAs = document.getElementById('loggedInAs');

function addFeedLine(text) {
  const div = document.createElement('div');
  div.className = 'feed-item';
  div.innerHTML = `<div>${text}</div><div class="meta">${new Date().toLocaleTimeString()}</div>`;
  feedDiv.prepend(div);
  // keep feed manageable
  while (feedDiv.childElementCount > 150) feedDiv.removeChild(feedDiv.lastChild);
}

function renderAvailable() {
  availableStocksDiv.innerHTML = '';
  supported.forEach(t => {
    const el = document.createElement('div');
    el.className = 'stock';
    el.innerHTML = `
      <div style="display:flex;align-items:center">
        <div class="ticker">${t}</div>
        <div class="muted">Supported</div>
      </div>
      <div>
        <button class="btn-sub" data-t="${t}">Subscribe</button>
      </div>
    `;
    availableStocksDiv.appendChild(el);
  });
  availableStocksDiv.querySelectorAll('.btn-sub').forEach(b => {
    b.onclick = () => {
      const t = b.getAttribute('data-t');
      socket.emit('subscribe', { ticker: t });
    };
  });
}

function renderSubscriptions() {
  subscriptionsListDiv.innerHTML = '';
  if (subscriptions.size === 0) {
    subscriptionsListDiv.innerHTML = '<div class="stock"><div class="muted">No subscriptions yet</div></div>';
    return;
  }
  subscriptions.forEach(t => {
    const el = document.createElement('div');
    el.className = 'stock';
    el.innerHTML = `
      <div style="display:flex;align-items:center">
        <div class="ticker">${t}</div>
        <div class="price" id="price-${t}">--</div>
      </div>
      <div>
        <button class="btn-unsub" data-t="${t}">Unsubscribe</button>
      </div>
    `;
    subscriptionsListDiv.appendChild(el);
  });
  subscriptionsListDiv.querySelectorAll('.btn-unsub').forEach(b => {
    b.onclick = () => {
      const t = b.getAttribute('data-t');
      socket.emit('unsubscribe', { ticker: t });
    };
  });
}

// events
socket.on('connect', () => {
  addFeedLine('Connected to server');
});

socket.on('supported', (arr) => {
  supported = arr;
  renderAvailable();
});

socket.on('pricesSnapshot', (prices) => {
  // full snapshot; update UI prices for subscribed tickers
  Object.keys(prices).forEach(t => {
    const el = document.getElementById(`price-${t}`);
    if (el) el.textContent = `$${prices[t].toFixed(2)}`;
  });
});

socket.on('priceUpdate', ({ ticker, price, ts, changePct }) => {
  // only show in subscriptions area if subscribed
  if (subscriptions.has(ticker)) {
    const el = document.getElementById(`price-${ticker}`);
    if (el) el.textContent = `$${parseFloat(price).toFixed(2)}`;
    // color the feed line based on up/down
    const sign = changePct > 0 ? '+' : (changePct < 0 ? '' : '');
    addFeedLine(`${ticker} — $${parseFloat(price).toFixed(2)} (${sign}${parseFloat(changePct).toFixed(2)}%)`);
  }
});

socket.on('subscribed', ({ ticker }) => {
  subscriptions.add(ticker);
  renderSubscriptions();
  addFeedLine(`Subscribed to ${ticker}`);
});

socket.on('unsubscribed', ({ ticker }) => {
  subscriptions.delete(ticker);
  renderSubscriptions();
  addFeedLine(`Unsubscribed from ${ticker}`);
});

socket.on('loginSuccess', ({ email }) => {
  myEmail = email;
  loggedInAs.textContent = `Logged in as ${email}`;
  emailInput.value = '';
});

socket.on('errorMessage', (msg) => {
  addFeedLine(`Error: ${msg}`);
});

// UI handlers
loginBtn.onclick = () => {
  const email = emailInput.value && emailInput.value.trim();
  if (!email) {
    alert('Please enter an email to login');
    return;
  }
  socket.emit('login', { email });
};

// initial rendering
renderAvailable();
renderSubscriptions();
