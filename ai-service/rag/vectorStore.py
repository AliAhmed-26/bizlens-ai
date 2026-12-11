from langchain_chroma import Chroma
from rag.embeddings import getEmbeddings


def loadVectorStore(business_id):
    return Chroma(
        collection_name=f"bizlens_file_{business_id}",
        embedding_function=getEmbeddings(),
        persist_directory="./chroma_db"
    )


def vectorStore(chunk, business_id):
    vector_store = loadVectorStore(business_id)
    # Do not reset the collection: each uploaded file shares the business collection.
    vector_store.add_documents(chunk)
    return vector_store


def deleteVectorStore(business_id, file_id):
    try:
        vector_store = loadVectorStore(business_id)

        # Each document carries its own file_id metadata, so only that file is removed.
        vector_store.delete(
            where={"file_id": str(file_id)}
        )

        return True
    except Exception as error:
        print("Vector Store Delete Error:", error)
        return False
