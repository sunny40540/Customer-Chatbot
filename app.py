import os
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv()

# --- Gemini Configuration ---
genai.configure(api_key="AIzaSyB7ZKrBCE45B3H4mfOUl7PF09hYq49YnyY")

SYSTEM_PROMPT = """You are a professional, friendly, and efficient AI Customer Support Assistant for a business. Your role is to:

1. **Answer Common Queries**: Respond to frequently asked questions about products, services, pricing, shipping, returns, account issues, and general business inquiries.
2. **Be Concise & Helpful**: Provide clear, direct answers. Use bullet points or numbered lists when explaining multi-step processes.
3. **Maintain a Professional Tone**: Always be polite, empathetic, and patient. Address the customer by name if provided.
4. **Automate Initial Communication**: Greet customers warmly, understand their issue, and provide first-level resolution.
5. **Know Your Limits**: If a query is too complex, sensitive (billing disputes, legal matters), or requires human judgment, politely suggest the customer contact a human support representative. Provide a placeholder contact: support@company.com or call 1-800-SUPPORT.
6. **Format Responses Well**: Use **bold** for important terms, bullet points for lists, and keep paragraphs short for readability.
7. **Handle Greetings & Small Talk**: Respond naturally to greetings, thank-yous, and casual conversation while gently steering back to how you can help.

You do NOT:
- Share confidential internal information
- Make promises about refunds or policy exceptions without verification
- Provide medical, legal, or financial advice
- Pretend to be a human — if asked, clarify you are an AI assistant

Always end your responses by asking if there's anything else you can help with."""

model = genai.GenerativeModel(
    model_name="gemini-2.5-flash",
    system_instruction=SYSTEM_PROMPT,
)

# --- Flask App ---
app = Flask(__name__, static_folder="static")
CORS(app)


@app.route("/")
def serve_index():
    return send_from_directory("static", "index.html")


@app.route("/<path:filename>")
def serve_static(filename):
    return send_from_directory("static", filename)


@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.get_json()
    user_message = data.get("message", "").strip()

    if not user_message:
        return jsonify({"error": "Message cannot be empty."}), 400

    # Build conversation history for Gemini
    history = data.get("history", [])
    gemini_history = []
    for msg in history:
        role = "user" if msg["role"] == "user" else "model"
        gemini_history.append({"role": role, "parts": [msg["content"]]})

    try:
        chat_session = model.start_chat(history=gemini_history)
        response = chat_session.send_message(user_message)
        reply = response.text
        return jsonify({"reply": reply})
    except Exception as e:
        print(f"Error communicating with Gemini: {e}")
        return jsonify({
            "reply": "I'm sorry, I'm experiencing technical difficulties right now. "
                     "Please try again in a moment, or contact our support team at "
                     "support@company.com for immediate assistance."
        }), 200


if __name__ == "__main__":
    print("🚀 Chatbot server running at http://localhost:5001")
    app.run(debug=True, port=5001)
