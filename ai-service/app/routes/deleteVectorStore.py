from flask import Blueprint, request, jsonify
from rag.vectorStore import deleteVectorStore

delete_blueprint = Blueprint("delete", __name__)

@delete_blueprint.route("/delete-file/<int:file_id>", methods=["DELETE"])
def delete_file(file_id):

    result = deleteVectorStore(file_id)

    if result:
        return jsonify({
            "message": "Vector store deleted successfully"
        }), 200

    return jsonify({
        "message": "Vector store deletion failed"
    }), 500