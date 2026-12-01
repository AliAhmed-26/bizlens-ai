from rag.ingestion import rowsToDocuments
from rag.vectorStore import vectorStore

def ingestFile(rows, file_id):

    print("Rows received:", len(rows))

    documents = rowsToDocuments(rows, file_id)
    print("Documents created:", len(documents))

    vector_store = vectorStore(documents, file_id)
    print("Vector store created:", vector_store)

    return vector_store