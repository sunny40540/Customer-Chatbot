# 🤖 AI Customer Support Chatbot

An intelligent customer interaction chatbot powered by **Google Gemini 2.5 Flash**, built with a Python Flask backend and a modern dark-themed frontend. Designed to answer common customer queries, automate initial client communication, and reduce manual support workload.

![Python](https://img.shields.io/badge/Python-3.9+-3776AB?logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-3.1-000000?logo=flask)
![Gemini](https://img.shields.io/badge/Google%20Gemini-2.5%20Flash-4285F4?logo=google&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

---

## 📋 Table of Contents

- [Features](#-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Usage](#-usage)
- [API Reference](#-api-reference)
- [Customization](#-customization)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)
- [Author](#-author)

---

## ✨ Features

- **AI-Powered Responses** — Uses Google Gemini 2.5 Flash for natural, context-aware conversations
- **Conversation Memory** — Maintains chat history for coherent multi-turn dialogues
- **Smart System Prompt** — Pre-configured as a professional customer support agent
- **Quick Topic Shortcuts** — Sidebar buttons for common query categories (Products, Pricing, Shipping, Returns, Contact, Account)
- **Suggestion Chips** — One-click starter prompts on the welcome screen
- **Markdown Rendering** — Bot responses render bold text, lists, code blocks, links, and blockquotes
- **Typing Indicator** — Animated dots while the AI is generating a response
- **Responsive Design** — Fully functional on desktop and mobile devices
- **Dark Glassmorphism UI** — Premium dark theme with gradient accents and smooth animations
- **New Chat / Clear Chat** — Reset conversations instantly
- **Error Handling** — Graceful fallback messages when the API is unavailable

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────┐
│                      Browser (Client)                   │
│  ┌─────────────┐  ┌─────────────┐  ┌────────────────┐  │
│  │ index.html  │  │  style.css  │  │   script.js    │  │
│  │ (Structure) │  │  (Styling)  │  │ (Chat Logic)   │  │
│  └─────────────┘  └─────────────┘  └───────┬────────┘  │
│                                            │            │
└────────────────────────────────────────────┼────────────┘
                                             │ HTTP POST
                                             │ /api/chat
                                             ▼
┌─────────────────────────────────────────────────────────┐
│                   Flask Server (app.py)                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ Static File  │  │  /api/chat   │  │   System     │  │
│  │   Serving    │  │  Endpoint    │  │   Prompt     │  │
│  └──────────────┘  └──────┬───────┘  └──────────────┘  │
│                           │                             │
└───────────────────────────┼─────────────────────────────┘
                            │ API Request
                            ▼
               ┌─────────────────────────┐
               │   Google Gemini API     │
               │   (gemini-2.5-flash)    │
               └─────────────────────────┘
```

### Request Flow

1. User types a message in the chat input
2. `script.js` sends a `POST` request to `/api/chat` with the message and conversation history
3. `app.py` receives the request, constructs the Gemini chat session with history
4. Gemini API processes the message with the system prompt context and returns a response
5. Flask sends the response back as JSON
6. `script.js` renders the bot's reply with markdown formatting

---

## 🛠 Tech Stack

| Layer      | Technology                | Purpose                          |
|------------|---------------------------|----------------------------------|
| **AI**     | Google Gemini 2.5 Flash   | Natural language understanding   |
| **Backend**| Python 3.9+ / Flask       | REST API server                  |
| **Frontend**| HTML5 / CSS3 / JavaScript | Chat interface                   |
| **Styling**| Vanilla CSS (Glassmorphism)| Premium dark theme              |
| **Font**   | Inter (Google Fonts)      | Modern typography                |
| **CORS**   | Flask-CORS                | Cross-origin request handling    |

---

## 📁 Project Structure

```
chatbot/
├── app.py                 # Flask backend server + Gemini integration
├── requirements.txt       # Python dependencies
├── .env                   # API key configuration (not tracked by git)
├── .gitignore             # Git ignore rules
├── README.md              # Project documentation
└── static/
    ├── index.html         # Chat UI markup
    ├── style.css          # Dark glassmorphism theme + animations
    └── script.js          # Client-side chat logic + markdown renderer
```

---

## 🚀 Getting Started

### Prerequisites

- **Python 3.9+** installed
- A **Google Gemini API key** — get one free at [Google AI Studio](https://aistudio.google.com/apikey)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/chatbot.git
cd chatbot

# 2. Create a virtual environment (recommended)
python -m venv .venv
source .venv/bin/activate        # macOS/Linux
# .venv\Scripts\activate         # Windows

# 3. Install dependencies
pip install -r requirements.txt

# 4. Configure your API key
#    Open .env and replace the placeholder with your actual key
#    Or set it directly in app.py (line 10)

# 5. Start the server
python app.py
```

### Access the App

Open your browser and navigate to:

```
http://localhost:5001
```

---

## 💬 Usage

### Sending Messages
- Type your question in the input field and press **Enter** to send
- Use **Shift + Enter** to add a new line without sending

### Quick Topics (Sidebar)
Click any sidebar topic to instantly ask about:
- 📦 **Products** — What products do you offer?
- 💰 **Pricing** — What are your pricing plans?
- 🚚 **Shipping** — Shipping and delivery policies
- 🔄 **Returns** — Return and refund policies
- 📞 **Contact** — How to reach human support
- 👤 **Account** — Account-related help

### Suggestion Chips
On the welcome screen, click any chip to start a conversation:
- 🛍️ Products & Services
- 🕐 Business Hours
- 📦 Order Issues
- 👤 Account Setup

### Managing Conversations
- **New Conversation** — Click the sidebar button to start fresh
- **Clear Chat** — Click the 🗑️ icon in the header to clear messages

---

## 📡 API Reference

### `POST /api/chat`

Send a message and receive an AI-generated response.

**Request Body:**

```json
{
  "message": "What are your pricing plans?",
  "history": [
    { "role": "user", "content": "Hello" },
    { "role": "bot", "content": "Hi! How can I help you today?" }
  ]
}
```

**Success Response (200):**

```json
{
  "reply": "We offer three pricing tiers: **Basic** ($9/mo), **Pro** ($29/mo), and **Enterprise** (custom pricing)..."
}
```

**Error Response (400):**

```json
{
  "error": "Message cannot be empty."
}
```

---

## ⚙ Customization

### Change the System Prompt

Edit the `SYSTEM_PROMPT` variable in `app.py` to customize the chatbot's personality, tone, and knowledge domain:

```python
SYSTEM_PROMPT = """You are a professional customer support agent for [Your Company].
You specialize in [your domain]..."""
```

### Change the AI Model

Update the `model_name` in `app.py`:

```python
model = genai.GenerativeModel(
    model_name="gemini-2.5-flash",  # or "gemini-2.0-flash", "gemini-2.5-pro"
    system_instruction=SYSTEM_PROMPT,
)
```

### Change the Port

Modify the last line of `app.py`:

```python
app.run(debug=True, port=5001)  # Change 5001 to your preferred port
```

### Customize the Theme

Edit `static/style.css` — all design tokens are defined as CSS variables at the top of the file:

```css
:root {
    --bg-primary: #0a0a0f;
    --accent-gradient: linear-gradient(135deg, #6366f1, #8b5cf6, #a855f7);
    /* ... more customizable tokens */
}
```

---

## 🔧 Troubleshooting

| Issue | Solution |
|-------|----------|
| `API key not valid` | Verify your Gemini API key at [AI Studio](https://aistudio.google.com/apikey) and update `app.py` line 10 |
| `Address already in use` | Kill the existing process: `lsof -ti:5001 \| xargs kill -9` then restart |
| `Access to 127.0.0.1 denied (403)` | macOS AirPlay uses port 5000 — the app runs on **port 5001** instead |
| `Technical difficulties` error in chat | Check the terminal logs for the specific Gemini API error |
| Chat not responding | Ensure the Flask server is running in the terminal |

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/new-feature`)
3. Commit your changes (`git commit -m 'Add new feature'`)
4. Push to the branch (`git push origin feature/new-feature`)
5. Open a Pull Request

---

## 👨‍💻 Author

**Deepanshu Payal**

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<p align="center">
  Made with ❤️ using Google Gemini AI
</p>
