from rag.ingestion import rowsToDocuments, splitDocument
from rag.vectorStore import vectorStore

def ingestFile(rows, file_id):
    documents= rowsToDocuments(rows,file_id)
    vector_store = vectorStore(documents, file_id)
    return vector_store