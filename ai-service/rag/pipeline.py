from rag.ingestion import rowsToDocuments
from rag.vectorStore import vectorStore

def ingestFile(rows, business_id):


    documents = rowsToDocuments(rows, business_id)

    vector_store = vectorStore(documents, business_id)

    return vector_store