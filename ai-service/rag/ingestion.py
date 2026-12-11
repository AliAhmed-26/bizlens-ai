from langchain_core.documents import Document
import json


def rowsToDocuments(rows, business_id, file_id):
    documents = []

    for row in rows:
        row_text = json.dumps(
            row["row_data"],
            ensure_ascii=False
        )

        document = Document(
            page_content=row_text,
            metadata={
                "business_id": int(business_id),
                "file_id": str(file_id),
                "row_number": int(row["row_number"])
            }
        )

        documents.append(document)

    return documents
