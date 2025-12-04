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
const loginArea = document.getElementById('loginArea');
const loggedInDiv = document.getElementById('loggedIn');
const logoutBtn = document.getElementById('logoutBtn');
const themeToggle = document.getElementById('theme-toggle');

// --- Theme Management ---
function setInitialTheme() {
    const preferredTheme = localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', preferredTheme);
}

themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
});


// --- Feed & UI Rendering ---
function addFeedLine(text) {
    const div = document.createElement('div');
    div.className = 'feed-item';
    div.innerHTML = `<div>${text}</div><div class="meta">${new Date().toLocaleTimeString()}</div>`;
    feedDiv.prepend(div);
    if (feedDiv.childElementCount > 150) {
        feedDiv.removeChild(feedDiv.lastChild);
    }
}

function renderAvailable() {
    availableStocksDiv.innerHTML = '';
    if (supported.length === 0) {
        availableStocksDiv.innerHTML = '<div class="stock"><div class="muted">No stocks available</div></div>';
        return;
    }
    supported.forEach(t => {
        const el = document.createElement('div');
        el.className = 'stock';
        el.innerHTML = `
      <div style="display:flex;align-items:center">
        <div class="ticker">${t}</div>
      </div>
      <div>
        <button class="btn-sub" data-t="${t}">Subscribe</button>
      </div>
    `;
        availableStocksDiv.appendChild(el);
    });
    availableStocksDiv.querySelectorAll('.btn-sub').forEach(b => {
        b.onclick = () => {
            if (!myEmail) {
                alert('Please login to subscribe.');
                return;
            }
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


// --- Socket Event Handlers ---
socket.on('connect', () => {
    addFeedLine('Connected to server');
    const storedEmail = localStorage.getItem('email');
    if (storedEmail) {
        socket.emit('login', { email: storedEmail });
    }
});

socket.on('supported', (arr) => {
    supported = arr;
    renderAvailable();
});

socket.on('pricesSnapshot', (prices) => {
    Object.keys(prices).forEach(t => {
        const el = document.getElementById(`price-${t}`);
        if (el) el.textContent = `$${prices[t].toFixed(2)}`;
    });
});

socket.on('priceUpdate', ({ ticker, price, changePct }) => {
    if (subscriptions.has(ticker)) {
        const el = document.getElementById(`price-${ticker}`);
        if (el) el.textContent = `$${parseFloat(price).toFixed(2)}`;
        
        const sign = changePct > 0 ? '+' : (changePct < 0 ? '' : '');
        const changeClass = changePct > 0 ? 'up' : (changePct < 0 ? 'down' : '');
        addFeedLine(`<span class="${changeClass}">${ticker} — $${parseFloat(price).toFixed(2)} (${sign}${parseFloat(changePct).toFixed(2)}%)</span>`);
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
    localStorage.setItem('email', email);
    loggedInAs.textContent = `Logged in as ${email}`;
    emailInput.value = '';
    loginArea.classList.add('hidden');
    loggedInDiv.classList.remove('hidden');
    addFeedLine(`Logged in as ${email}`);
});

socket.on('errorMessage', (msg) => {
    addFeedLine(`Error: ${msg}`);
});

// --- UI Event Handlers ---
loginBtn.onclick = () => {
    const email = emailInput.value && emailInput.value.trim();
    if (!email) {
        alert('Please enter an email to login');
        return;
    }
    socket.emit('login', { email });
};

logoutBtn.onclick = () => {
    addFeedLine(`Logged out`);
    myEmail = null;
    localStorage.removeItem('email');
    subscriptions.clear();
    renderSubscriptions();
    loginArea.classList.remove('hidden');
    loggedInDiv.classList.add('hidden');
    loggedInAs.textContent = '';
};


// --- Initial Load ---
setInitialTheme();
renderAvailable();
renderSubscriptions();