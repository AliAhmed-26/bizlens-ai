from flask import Blueprint, jsonify
from rag.vectorStore import deleteVectorStore

delete_blueprint = Blueprint("delete", __name__)


@delete_blueprint.route(
    "/delete-file/<int:business_id>/<file_id>",
    methods=["DELETE"]
)
def delete_file(business_id, file_id):
    result = deleteVectorStore(business_id, file_id)

    if result:
        return jsonify({
            "message": "Document vectors deleted successfully"
        }), 200

    return jsonify({
        "message": "Vector deletion failed"
    }), 500
