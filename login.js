(() => {
    'use strict';

    const KEYS = {
        accounts: 'fooddrop_accounts_v1',
        user: 'fooddrop_user_v2',
        remember: 'fooddrop_remember_v1',
        city: 'fooddrop_city_v2',
        gold: 'fooddrop_gold_v2',
        orders: 'fooddrop_orders_v1',
        cart: 'fooddrop_cart_v2',
    };

    function readJson(storage, key, fallback) {
        try {
            const raw = storage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch {
            return fallback;
        }
    }

    function writeJson(storage, key, value) {
        try {
            storage.setItem(key, JSON.stringify(value));
        } catch {
            // Ignore private mode / quota errors
        }
    }

    function removeKey(storage, key) {
        try {
            storage.removeItem(key);
        } catch {
            // Ignore
        }
    }

    function getActiveSession() {
        return readJson(window.localStorage, KEYS.user, null)
            || readJson(window.sessionStorage, KEYS.user, null);
    }

    function getAccounts() {
        const list = readJson(window.localStorage, KEYS.accounts, []);
        return Array.isArray(list) ? list : [];
    }

    function saveAccounts(accounts) {
        writeJson(window.localStorage, KEYS.accounts, accounts);
    }

    async function hashPassword(password, salt) {
        const input = `${salt}:${password}`;
        if (window.crypto && window.crypto.subtle) {
            const data = new TextEncoder().encode(input);
            const buf = await window.crypto.subtle.digest('SHA-256', data);
            return Array.from(new Uint8Array(buf))
                .map((b) => b.toString(16).padStart(2, '0'))
                .join('');
        }
        // Fallback deterministic hash when crypto.subtle is unavailable
        let h1 = 0xdeadbeef ^ input.length;
        let h2 = 0x41c6ce57 ^ input.length;
        for (let i = 0; i < input.length; i += 1) {
            const ch = input.charCodeAt(i);
            h1 = Math.imul(h1 ^ ch, 2654435761);
            h2 = Math.imul(h2 ^ ch, 1597334677);
        }
        h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
        h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
        return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
    }

    function makeSalt() {
        if (window.crypto && window.crypto.getRandomValues) {
            const bytes = new Uint8Array(12);
            window.crypto.getRandomValues(bytes);
            return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
        }
        return `${Date.now().toString(16)}_${Math.random().toString(16).slice(2)}`;
    }

    function titleFromEmail(email) {
        return email.split('@')[0]
            .replace(/[._-]+/g, ' ')
            .trim()
            .replace(/\b\w/g, (ch) => ch.toUpperCase()) || 'Guest';
    }

    // DOM refs
    const signedInView = document.getElementById('signed-in-view');
    const signedInAvatar = document.getElementById('signed-in-avatar');
    const signedInStatus = document.getElementById('signed-in-status');
    const signedInName = document.getElementById('signed-in-name');
    const signedInEmail = document.getElementById('signed-in-email');
    const signedInCity = document.getElementById('signed-in-city');
    const signedInGold = document.getElementById('signed-in-gold');

    const formView = document.getElementById('auth-form-view');
    const rememberedBanner = document.getElementById('remembered-banner');
    const rememberedGreeting = document.getElementById('remembered-greeting');
    const rememberedEmailText = document.getElementById('remembered-email-text');
    const forgetUserBtn = document.getElementById('forget-user-btn');

    const heading = document.getElementById('auth-heading');
    const sub = document.getElementById('auth-sub');
    const tabLogin = document.getElementById('page-tab-login');
    const tabSignup = document.getElementById('page-tab-signup');
    const nameGroup = document.getElementById('page-name-group');
    const nameInput = document.getElementById('page-name');
    const emailInput = document.getElementById('page-email');
    const passwordInput = document.getElementById('page-password');
    const passwordToggle = document.getElementById('password-toggle');
    const rememberMe = document.getElementById('remember-me');
    const errorEl = document.getElementById('page-auth-error');
    const submitBtn = document.getElementById('page-auth-submit');
    const toastEl = document.getElementById('toast');

    let toastTimer;
    function showToast(msg) {
        clearTimeout(toastTimer);
        toastEl.textContent = msg;
        toastEl.classList.add('show');
        toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
    }

    const params = new URLSearchParams(window.location.search);
    let mode = params.get('mode') === 'signup' ? 'signup' : 'login';

    function setMode(nextMode) {
        mode = nextMode;
        const isSignup = mode === 'signup';
        tabLogin.classList.toggle('active', !isSignup);
        tabLogin.setAttribute('aria-selected', String(!isSignup));
        tabSignup.classList.toggle('active', isSignup);
        tabSignup.setAttribute('aria-selected', String(isSignup));
        nameGroup.hidden = !isSignup;
        passwordInput.setAttribute('autocomplete', isSignup ? 'new-password' : 'current-password');
        heading.textContent = isSignup ? 'Create your account' : 'Log in to FoodDrop';
        sub.textContent = isSignup
            ? 'Save your name, delivery city, and cart locally on this browser.'
            : 'Enter your email and password to pick up where you left off.';
        submitBtn.textContent = isSignup ? 'Create Account' : 'Log in';
        errorEl.textContent = '';
    }

    function renderRememberedBanner() {
        const remembered = readJson(window.localStorage, KEYS.remember, null);
        if (remembered && remembered.email) {
            const firstName = (remembered.name || titleFromEmail(remembered.email)).split(/\s+/)[0];
            rememberedGreeting.textContent = `Welcome back, ${firstName}`;
            rememberedEmailText.textContent = remembered.email;
            rememberedBanner.hidden = false;
            if (!emailInput.value) {
                emailInput.value = remembered.email;
            }
            rememberMe.checked = true;
        } else {
            rememberedBanner.hidden = true;
        }
    }

    function formatINR(amount) {
        return `\u20B9${Math.round(amount).toLocaleString('en-IN')}`;
    }

    function renderOrderHistory(email) {
        const listEl = document.getElementById('order-history-list');
        const countEl = document.getElementById('order-history-count');
        if (!listEl || !countEl) return;

        const all = readJson(window.localStorage, KEYS.orders, []);
        const orders = (Array.isArray(all) ? all : []).filter((ord) => ord && ord.email === email);
        countEl.textContent = `${orders.length} ${orders.length === 1 ? 'order' : 'orders'}`;
        listEl.textContent = '';

        if (orders.length === 0) {
            const empty = document.createElement('p');
            empty.className = 'order-history-empty';
            empty.textContent = 'No orders placed yet. Your completed demo orders will appear here with one-click reorder.';
            listEl.appendChild(empty);
            return;
        }

        orders.slice(0, 8).forEach((order) => {
            const card = document.createElement('div');
            card.className = 'order-history-card';

            const top = document.createElement('div');
            top.className = 'order-history-top';

            const idEl = document.createElement('strong');
            idEl.textContent = order.id;

            const totalEl = document.createElement('span');
            totalEl.className = 'order-history-total';
            totalEl.textContent = formatINR(order.total || 0);

            top.append(idEl, totalEl);

            const meta = document.createElement('p');
            meta.className = 'order-history-meta';
            const dateLabel = order.placedAt
                ? new Date(order.placedAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
                : 'Recent order';
            meta.textContent = `${dateLabel} \u00B7 ${order.city || 'Delhi NCR'} \u00B7 ${order.paymentMethod || 'UPI'}`;

            const itemsLine = document.createElement('p');
            itemsLine.className = 'order-history-items';
            itemsLine.textContent = (order.items || [])
                .map((it) => `${it.qty}\u00D7 ${it.name}${it.addonLabels && it.addonLabels.length ? ` (${it.addonLabels.join(', ')})` : ''}`)
                .join(' \u00B7 ');

            const reorderBtn = document.createElement('button');
            reorderBtn.type = 'button';
            reorderBtn.className = 'reorder-btn';
            reorderBtn.textContent = 'Reorder';
            reorderBtn.addEventListener('click', () => {
                const nextCart = {};
                (order.items || []).forEach((it) => {
                    if (!it || !it.itemId || !it.qty) return;
                    const addonIds = Array.isArray(it.addonIds) ? [...it.addonIds].sort() : [];
                    const key = addonIds.length ? `${it.itemId}::${addonIds.join('|')}` : it.itemId;
                    nextCart[key] = {
                        itemId: it.itemId,
                        qty: it.qty,
                        addonIds,
                        unitPrice: it.unitPrice,
                        addonLabels: it.addonLabels || [],
                    };
                });
                writeJson(window.localStorage, KEYS.cart, nextCart);
                window.location.href = 'index.html?openCart=1#menu';
            });

            card.append(top, meta, itemsLine, reorderBtn);
            listEl.appendChild(card);
        });
    }

    function renderSignedIn(session) {
        const city = readJson(window.localStorage, KEYS.city, 'Delhi NCR');
        const gold = Boolean(readJson(window.localStorage, KEYS.gold, false));
        signedInAvatar.textContent = (session.name || 'U').trim().charAt(0).toUpperCase();
        signedInStatus.textContent = session.remembered
            ? 'Remembered on this browser'
            : 'Signed in for this session';
        signedInName.textContent = session.name;
        signedInEmail.textContent = session.email;
        signedInCity.textContent = city;
        signedInGold.textContent = gold ? 'Active' : 'Inactive';
        renderOrderHistory(session.email);

        signedInView.hidden = false;
        formView.hidden = true;
    }

    function showFormView() {
        signedInView.hidden = true;
        formView.hidden = false;
        renderRememberedBanner();
        setMode(mode);
    }

    tabLogin.addEventListener('click', () => setMode('login'));
    tabSignup.addEventListener('click', () => setMode('signup'));

    passwordToggle.addEventListener('click', () => {
        const showing = passwordInput.type === 'text';
        passwordInput.type = showing ? 'password' : 'text';
        passwordToggle.setAttribute('aria-pressed', String(!showing));
        passwordToggle.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
    });

    forgetUserBtn.addEventListener('click', () => {
        removeKey(window.localStorage, KEYS.remember);
        emailInput.value = '';
        passwordInput.value = '';
        rememberedBanner.hidden = true;
        showToast('Cleared remembered email from this browser.');
    });

    document.getElementById('switch-account-btn').addEventListener('click', () => {
        removeKey(window.localStorage, KEYS.user);
        removeKey(window.sessionStorage, KEYS.user);
        emailInput.value = '';
        passwordInput.value = '';
        mode = 'login';
        showFormView();
        emailInput.focus();
    });

    document.getElementById('page-signout-btn').addEventListener('click', () => {
        const active = getActiveSession();
        removeKey(window.localStorage, KEYS.user);
        removeKey(window.sessionStorage, KEYS.user);
        showFormView();
        if (active && active.name) {
            showToast(`Signed out from ${active.name}.`);
        }
    });

    document.getElementById('page-auth-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        errorEl.textContent = '';

        const fullName = nameInput.value.trim();
        const email = emailInput.value.trim().toLowerCase();
        const password = passwordInput.value;
        const shouldRemember = rememberMe.checked;

        if (mode === 'signup' && fullName.length < 2) {
            errorEl.textContent = 'Please enter your full name.';
            nameInput.focus();
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            errorEl.textContent = 'Please enter a valid email address.';
            emailInput.focus();
            return;
        }
        if (password.length < 6) {
            errorEl.textContent = 'Password must be at least 6 characters.';
            passwordInput.focus();
            return;
        }

        const accounts = getAccounts();
        let displayName;

        if (mode === 'signup') {
            const existing = accounts.find((acc) => acc.email === email);
            if (existing) {
                errorEl.textContent = 'An account with this email already exists. Switch to Log in.';
                return;
            }
            const salt = makeSalt();
            const passHash = await hashPassword(password, salt);
            const now = new Date().toISOString();
            displayName = fullName;
            accounts.push({
                name: fullName,
                email,
                salt,
                passHash,
                createdAt: now,
                lastLoginAt: now,
            });
            saveAccounts(accounts);
        } else {
            const existing = accounts.find((acc) => acc.email === email);
            if (existing) {
                const candidateHash = await hashPassword(password, existing.salt);
                if (candidateHash !== existing.passHash) {
                    errorEl.textContent = 'Incorrect password for this email.';
                    passwordInput.focus();
                    return;
                }
                existing.lastLoginAt = new Date().toISOString();
                saveAccounts(accounts);
                displayName = existing.name;
            } else {
                // Allow quick demo login while registering local profile securely
                const salt = makeSalt();
                const passHash = await hashPassword(password, salt);
                const now = new Date().toISOString();
                displayName = titleFromEmail(email);
                accounts.push({
                    name: displayName,
                    email,
                    salt,
                    passHash,
                    createdAt: now,
                    lastLoginAt: now,
                });
                saveAccounts(accounts);
            }
        }

        const session = {
            name: displayName,
            email,
            remembered: shouldRemember,
            signedInAt: new Date().toISOString(),
        };

        removeKey(window.localStorage, KEYS.user);
        removeKey(window.sessionStorage, KEYS.user);

        if (shouldRemember) {
            writeJson(window.localStorage, KEYS.user, session);
            writeJson(window.localStorage, KEYS.remember, { name: displayName, email });
        } else {
            writeJson(window.sessionStorage, KEYS.user, session);
            removeKey(window.localStorage, KEYS.remember);
        }

        const greetingFlag = mode === 'signup' ? 'new' : 'back';
        window.location.href = `index.html?welcome=${greetingFlag}#menu`;
    });

    // Init
    const active = getActiveSession();
    if (active && active.name && params.get('switch') !== '1') {
        renderSignedIn(active);
    } else {
        showFormView();
    }
})();
