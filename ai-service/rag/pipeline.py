from rag.ingestion import rowsToDocuments
from rag.vectorStore import vectorStore

def ingestFile(rows, business_id):

    print("Rows received:", len(rows))

    documents = rowsToDocuments(rows, business_id)
    print("Documents created:", len(documents))

    vector_store = vectorStore(documents, business_id)
    print("Vector store created:", vector_store)

    return vector_store