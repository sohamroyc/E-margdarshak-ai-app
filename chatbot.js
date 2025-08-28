(function() {
    const BOT_NAME = 'Margdarshak AI Assistant';
    const chatHistory = [];

    function ensureWidget() {
        if (document.getElementById('chatbot-launcher')) return;

        // Launcher button
        const launcher = document.createElement('button');
        launcher.id = 'chatbot-launcher';
        launcher.className = 'chatbot-launcher';
        launcher.setAttribute('aria-label', 'Open chat');
        launcher.innerHTML = '💬';

        // Panel
        const panel = document.createElement('div');
        panel.id = 'chatbot-panel';
        panel.className = 'chatbot-panel';
        panel.innerHTML = `
            <div class="chatbot-header">
                <div class="chatbot-title">${BOT_NAME}</div>
                <button class="chatbot-close" aria-label="Close">×</button>
            </div>
            <div class="chatbot-messages" id="chatbot-messages"></div>
            <div class="chatbot-input">
                <input id="chatbot-input" type="text" placeholder="Ask about programs, uploads, login..." />
                <button class="chatbot-send" id="chatbot-send">Send</button>
            </div>
        `;

        document.body.appendChild(launcher);
        document.body.appendChild(panel);

        // Events
        launcher.addEventListener('click', () => togglePanel(true));
        panel.querySelector('.chatbot-close').addEventListener('click', () => togglePanel(false));
        panel.querySelector('#chatbot-send').addEventListener('click', sendMessage);
        panel.querySelector('#chatbot-input').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') sendMessage();
        });

        // Greeting
        addBotMessage(`Hi! I can help you with student programs, uploading documents, or logging in. Try asking: "How do I upload my resume?"`);
    }

    function togglePanel(open) {
        const panel = document.getElementById('chatbot-panel');
        if (!panel) return;
        panel.style.display = open ? 'block' : 'none';
    }

    function addMessage(text, from) {
        const container = document.getElementById('chatbot-messages');
        if (!container) return;
        const wrap = document.createElement('div');
        wrap.className = `chatbot-message ${from === 'user' ? 'from-user' : 'from-bot'}`;
        wrap.innerHTML = `<div class="bubble">${text}</div>`;
        container.appendChild(wrap);
        container.scrollTop = container.scrollHeight;
    }

    function addBotMessage(text) { addMessage(text, 'bot'); }

    function sendMessage() {
        const input = document.getElementById('chatbot-input');
        const text = (input?.value || '').trim();
        if (!text) return;
        addMessage(text, 'user');
        input.value = '';
        chatHistory.push({ role: 'user', content: text });
        const setKeyMatch = /^set\s+key\s+(.+)/i.exec(text);
        if (setKeyMatch) {
            const key = setKeyMatch[1].trim();
            try {
                localStorage.setItem('gemini_key', key);
                addBotMessage('✅ Gemini API key saved locally. Ask your question now.');
                chatHistory.push({ role: 'model', content: 'Gemini key stored.' });
            } catch (e) {
                addBotMessage('⚠️ Unable to save the key in this browser. You can also set window.GEMINI_API_KEY.');
            }
            return;
        }
        respond(text);
    }

    // Simple rule-based assistant with links to existing pages
    async function respond(text) {
        const t = text.toLowerCase();

        // Try Gemini first if API key available
        const geminiKey = getGeminiKey();
        if (geminiKey) {
            const pendingId = addPending('Thinking...');
            try {
                const reply = await askGemini(geminiKey, chatHistory);
                updatePending(pendingId, reply || "Sorry, I couldn't get a response.");
                chatHistory.push({ role: 'model', content: reply });
                return;
            } catch (err) {
                updatePending(pendingId, '⚠️ Gemini request failed. Falling back to quick help.');
            }
        }

        // Routing suggestions
        if (/(upload|resume|marksheet|documents)/.test(t)) {
            addBotMessage('You can upload your resume and marksheet on the Upload page. Opening it for you...');
            setTimeout(() => window.location.href = 'upload.html', 800);
            return;
        }
        if (/(login|sign in|sign-in)/.test(t)) {
            addBotMessage('Sure — taking you to the Sign In page.');
            setTimeout(() => window.location.href = 'login.html', 800);
            return;
        }
        if (/(student|class|college|graduate|internship|overseas|liberal)/.test(t)) {
            addBotMessage('Here are services tailored for students. Opening the Students page.');
            setTimeout(() => window.location.href = 'students.html', 800);
            return;
        }
        if (/(institution|school|dashboard)/.test(t)) {
            addBotMessage('Navigating to the Institutions solutions page.');
            setTimeout(() => window.location.href = 'institutions.html', 800);
            return;
        }
        if (/(coach|professional|practice|certification)/.test(t)) {
            addBotMessage('Opening programs for career professionals.');
            setTimeout(() => window.location.href = 'professionals.html', 800);
            return;
        }

        // Generic fallback
        addBotMessage("I'm here to help with navigation and basic questions. Ask me about uploads, login, or programs. To enable Gemini, type: set key YOUR_API_KEY");
    }

    // Provider hooks for future backend integration (OpenAI/Azure/etc.)
    window.ChatbotProvider = {
        async generate(serverUrl, messages) {
            // Example shape for future use
            try {
                const res = await fetch(serverUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ messages })
                });
                const data = await res.json();
                return data.reply || '';
            } catch (e) {
                console.error('Chat provider error', e);
                return '';
            }
        }
    };

    // ===== Gemini integration =====
    function getGeminiKey() {
        try {
            return window.GEMINI_API_KEY || localStorage.getItem('gemini_key') || '';
        } catch { return window.GEMINI_API_KEY || ''; }
    }

    function toGeminiContents(history) {
        return history.map(h => ({
            role: h.role === 'model' ? 'model' : 'user',
            parts: [{ text: h.content }]
        }));
    }

    async function askGemini(apiKey, history) {
        const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=' + encodeURIComponent(apiKey);
        const sysPreamble = 'You are a helpful web assistant for Margdarshak AI. Provide concise, friendly answers. If a question asks about site navigation, reply with clear steps and, when relevant, a one-sentence tip.';
        const contents = [
            { role: 'user', parts: [{ text: sysPreamble }] },
            ...toGeminiContents(history)
        ];
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents })
        });
        if (!res.ok) throw new Error('Gemini HTTP ' + res.status);
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        return text.trim();
    }

    function addPending(text) {
        const container = document.getElementById('chatbot-messages');
        if (!container) return '';
        const id = 'pending-' + Math.random().toString(36).slice(2);
        const wrap = document.createElement('div');
        wrap.className = 'chatbot-message from-bot';
        wrap.id = id;
        wrap.innerHTML = `<div class="bubble">${text}</div>`;
        container.appendChild(wrap);
        container.scrollTop = container.scrollHeight;
        return id;
    }

    function updatePending(id, text) {
        const el = document.getElementById(id);
        if (!el) { addBotMessage(text); return; }
        el.querySelector('.bubble').textContent = text;
    }

    // Initialize after DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', ensureWidget);
    } else {
        ensureWidget();
    }
})();


