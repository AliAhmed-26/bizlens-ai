from flask import Blueprint, request, jsonify
from rag.pipeline import ingestFile
import traceback

ingest_blueprint = Blueprint("ingest", __name__)


@ingest_blueprint.route("/ingest", methods=["POST"])
def ingestRoute():
    data = request.get_json(silent=True) or {}

    rows = data.get("rows")
    business_id = data.get("business_id")
    file_id = data.get("file_id")

    if not rows or not business_id or not file_id:
        return jsonify({
            "message": "Rows, business_id and file_id are required"
        }), 400

    try:
        ingestFile(rows, business_id, file_id)
        return jsonify({
            "message": "File successfully ingested",
            "business_id": business_id,
            "file_id": str(file_id)
        }), 200
    except Exception as error:
        print("File Ingestion Error:", error)
        traceback.print_exc()
        return jsonify({
            "message": "File ingestion failed"
        }), 500
