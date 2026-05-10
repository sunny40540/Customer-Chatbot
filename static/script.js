// ===== State =====
const API_URL = "/api/chat";
let conversationHistory = [];
let isProcessing = false;

// ===== DOM Elements =====
const chatMessages = document.getElementById("chatMessages");
const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const welcomeScreen = document.getElementById("welcomeScreen");
const clearBtn = document.getElementById("clearBtn");
const newChatBtn = document.getElementById("newChatBtn");
const sidebar = document.getElementById("sidebar");
const menuBtn = document.getElementById("menuBtn");
const sidebarClose = document.getElementById("sidebarClose");

// ===== Event Listeners =====
sendBtn.addEventListener("click", handleSend);

messageInput.addEventListener("input", () => {
    sendBtn.disabled = messageInput.value.trim() === "";
    autoResize();
});

messageInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        if (!sendBtn.disabled && !isProcessing) handleSend();
    }
});

clearBtn.addEventListener("click", clearChat);
newChatBtn.addEventListener("click", () => {
    clearChat();
    closeSidebar();
});

// Sidebar mobile toggle
menuBtn.addEventListener("click", openSidebar);
sidebarClose.addEventListener("click", closeSidebar);

// Quick topic & suggestion buttons
document.querySelectorAll(".topic-btn, .suggestion-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
        const query = btn.dataset.query;
        if (query) {
            messageInput.value = query;
            sendBtn.disabled = false;
            handleSend();
            closeSidebar();
        }
    });
});

// ===== Core Functions =====
async function handleSend() {
    const text = messageInput.value.trim();
    if (!text || isProcessing) return;

    isProcessing = true;
    sendBtn.disabled = true;

    // Hide welcome screen
    if (welcomeScreen) {
        welcomeScreen.style.display = "none";
    }

    // Render user message
    appendMessage("user", text);
    conversationHistory.push({ role: "user", content: text });

    messageInput.value = "";
    autoResize();

    // Show typing indicator
    const typingEl = showTypingIndicator();

    try {
        const res = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                message: text,
                history: conversationHistory.slice(0, -1), // exclude last user msg (sent separately)
            }),
        });

        const data = await res.json();
        const reply = data.reply || "Sorry, I couldn't process that. Please try again.";

        // Remove typing indicator
        typingEl.remove();

        // Render bot message
        appendMessage("bot", reply);
        conversationHistory.push({ role: "bot", content: reply });
    } catch (err) {
        typingEl.remove();
        appendMessage(
            "bot",
            "⚠️ I'm having trouble connecting right now. Please check your connection and try again."
        );
        console.error("Chat error:", err);
    }

    isProcessing = false;
    sendBtn.disabled = messageInput.value.trim() === "";
    messageInput.focus();
}

function appendMessage(role, content) {
    const msgEl = document.createElement("div");
    msgEl.className = `message ${role}`;

    const avatar = document.createElement("div");
    avatar.className = "message-avatar";

    if (role === "user") {
        avatar.textContent = "You";
    } else {
        avatar.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>`;
    }

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";

    if (role === "bot") {
        bubble.innerHTML = renderMarkdown(content);
    } else {
        bubble.textContent = content;
    }

    const timeEl = document.createElement("div");
    timeEl.className = "message-time";
    timeEl.textContent = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
    });

    const wrapper = document.createElement("div");
    wrapper.appendChild(bubble);
    wrapper.appendChild(timeEl);

    msgEl.appendChild(avatar);
    msgEl.appendChild(wrapper);
    chatMessages.appendChild(msgEl);
    scrollToBottom();
}

function showTypingIndicator() {
    const el = document.createElement("div");
    el.className = "typing-indicator";
    el.innerHTML = `
        <div class="message-avatar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
        </div>
        <div class="typing-dots">
            <span></span><span></span><span></span>
        </div>
    `;
    chatMessages.appendChild(el);
    scrollToBottom();
    return el;
}

function clearChat() {
    conversationHistory = [];
    // Remove all messages and typing indicators
    chatMessages.querySelectorAll(".message, .typing-indicator").forEach((el) => el.remove());
    // Show welcome screen
    if (welcomeScreen) {
        welcomeScreen.style.display = "";
    }
}

function scrollToBottom() {
    requestAnimationFrame(() => {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    });
}

function autoResize() {
    messageInput.style.height = "auto";
    messageInput.style.height = Math.min(messageInput.scrollHeight, 120) + "px";
}

// ===== Sidebar =====
let overlay = null;

function openSidebar() {
    sidebar.classList.add("open");
    if (!overlay) {
        overlay = document.createElement("div");
        overlay.className = "sidebar-overlay active";
        overlay.addEventListener("click", closeSidebar);
        document.body.appendChild(overlay);
    } else {
        overlay.classList.add("active");
    }
}

function closeSidebar() {
    sidebar.classList.remove("open");
    if (overlay) overlay.classList.remove("active");
}

// ===== Markdown Renderer =====
function renderMarkdown(text) {
    let html = text;

    // Escape HTML
    html = html
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

    // Code blocks (```)
    html = html.replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => {
        return `<pre><code>${code.trim()}</code></pre>`;
    });

    // Inline code
    html = html.replace(/`([^`]+)`/g, "<code>$1</code>");

    // Bold
    html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

    // Italic
    html = html.replace(/\*(.+?)\*/g, "<em>$1</em>");

    // Links
    html = html.replace(
        /\[([^\]]+)\]\(([^)]+)\)/g,
        '<a href="$2" target="_blank" rel="noopener">$1</a>'
    );

    // Unordered lists
    html = html.replace(/^[\-\*] (.+)$/gm, "<li>$1</li>");
    html = html.replace(/((?:<li>.*<\/li>\n?)+)/g, "<ul>$1</ul>");

    // Ordered lists
    html = html.replace(/^\d+\. (.+)$/gm, "<li>$1</li>");
    // Wrap consecutive ordered <li> in <ol> — already handled by ul but may need refinement

    // Blockquote
    html = html.replace(/^&gt; (.+)$/gm, "<blockquote>$1</blockquote>");

    // Paragraphs — split by double newline
    html = html
        .split(/\n\n+/)
        .map((block) => {
            block = block.trim();
            if (
                block.startsWith("<pre>") ||
                block.startsWith("<ul>") ||
                block.startsWith("<ol>") ||
                block.startsWith("<blockquote>") ||
                block.startsWith("<h")
            ) {
                return block;
            }
            return `<p>${block.replace(/\n/g, "<br>")}</p>`;
        })
        .join("");

    return html;
}

// ===== Init =====
messageInput.focus();
