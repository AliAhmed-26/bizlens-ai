from flask import Blueprint, jsonify
from rag.vectorStore import deleteVectorStore
import traceback

delete_blueprint = Blueprint("delete", __name__)


@delete_blueprint.route(
    "/delete-file/<int:business_id>/<file_id>",
    methods=["DELETE"]
)
def delete_file(business_id, file_id):
    try:
        deleteVectorStore(business_id, file_id)
        return jsonify({
            "message": "Document vectors deleted successfully"
        }), 200
    except Exception as error:
        print("Flask delete route error:", error)
        traceback.print_exc()
        return jsonify({
            "message": "Vector deletion failed"
        }), 500
