from langchain_chroma import Chroma
from rag.embeddings import getEmbeddings
import time
import traceback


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
        file_filter = {"file_id": str(file_id)}

        # Chroma deletion is idempotent: deleting an already-removed file is safe.
        vector_store.delete(where=file_filter)

        # Verify that no vectors for this file remain in the collection.
        remaining = vector_store.get(where=file_filter)
        if remaining.get("ids"):
            raise RuntimeError(
                f"Chroma still contains {len(remaining['ids'])} vectors for file {file_id}"
            )

        print(f"Deleted vectors for business_id={business_id}, file_id={file_id}")
        return True
    except Exception as error:
        print("Vector Store Delete Error:", error)
        traceback.print_exc()
        raise
