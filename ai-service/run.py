import os
from flask import Flask, jsonify
from app.routes.chat import chat_blueprint
from app.routes.ingest import ingest_blueprint
from app.routes.deleteVectorStore import delete_blueprint

app = Flask(__name__)

app.register_blueprint(chat_blueprint)
app.register_blueprint(ingest_blueprint)
app.register_blueprint(delete_blueprint)


@app.get("/")
@app.get("/health")
def health_check():
    return jsonify({"status": "ok"}), 200


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 8000)))
