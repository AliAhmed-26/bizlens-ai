from langchain_core.documents import Document
from  langchain_text_splitters import RecursiveCharacterTextSplitter
import json

def rowsToDocuments(rows, business_id):
    documents = []
    for row in rows:
        row_text = json.dumps(
            row["row_data"],
            ensure_ascii=False
        )
        document = Document(
            page_content=row_text,
            metadata = {
                "business_id" : business_id,
                "row_number" : row["row_number"]
            }        
        )

        documents.append(document)
    return documents


