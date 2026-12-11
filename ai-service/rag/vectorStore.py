from langchain_chroma import Chroma
from rag.embeddings import getEmbeddings
import time


def loadVectorStore(business_id):
    return Chroma(
        collection_name=f"bizlens_file_{business_id}",
        embedding_function=getEmbeddings(),
        persist_directory="./chroma_db"
    )


def vectorStore(documents, business_id, file_id):
    vector_store = loadVectorStore(business_id)

    # Remove any partial vectors from a previous failed attempt for this file.
    vector_store.delete(where={"file_id": str(file_id)})

    # Send at most 50 records per embedding request and pace requests.
    batch_size = 50
    for start in range(0, len(documents), batch_size):
        batch = documents[start:start + batch_size]
        vector_store.add_documents(batch)
        if start + batch_size < len(documents):
            time.sleep(1.1)

    return vector_store


def deleteVectorStore(business_id, file_id):
    try:
        vector_store = loadVectorStore(business_id)
        vector_store.delete(
            where={"file_id": str(file_id)}
        )
        return True
    except Exception as error:
        print("Vector Store Delete Error:", error)
        return False
