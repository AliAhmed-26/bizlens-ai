from flask import Blueprint, request, jsonify
# from app.services.llm import generateResponse
from rag.rag import generateAnswer


chat_blueprint = Blueprint("chat", __name__)

@chat_blueprint.route("/chat", methods=["POST"])

def chat():
    data = request.get_json()

    message = data.get("message", "")
    business_id = data.get("business_id")
    if not message:
        return jsonify({
            "message":"Message is required"}
            ),400

    response_chat = generateAnswer(message,business_id)
    return jsonify({
        "message": response_chat
    }), 200