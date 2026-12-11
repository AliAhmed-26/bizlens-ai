from rag.ingestion import rowsToDocuments
from rag.vectorStore import vectorStore


def ingestFile(rows, business_id, file_id):
    documents = rowsToDocuments(rows, business_id, file_id)
    return vectorStore(documents, business_id, file_id)
