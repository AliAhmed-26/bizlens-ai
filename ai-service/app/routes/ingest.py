from flask import Blueprint, request, jsonify
# from app.services.llm import generateResponse
from rag.pipeline import ingestFile


ingest_blueprint = Blueprint("ingest", __name__)

@ingest_blueprint.route("/ingest", methods=["POST"])

def ingestRoute():
    data = request.get_json()

    rows = data.get("rows")
    file_id = data.get("file_id")
    print("python ingest api working")
    if not rows or not file_id:
        return jsonify({
            "message":"Rows and file_id are required"}
            ),400

# This is inputting full document so there is no naming inconsistency with documentUploadContoller:55
    vector_store_route = ingestFile(rows,file_id)
    return jsonify({
        "message": "File successfully ingested",
        "file_id":file_id
    }), 200