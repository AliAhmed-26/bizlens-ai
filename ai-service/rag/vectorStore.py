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
    vector_store.reset_collection()
    vector_store.add_documents(chunk)
    return vector_store

def deleteVectorStore(file_id):

    collection_name = f"bizlens_file_{file_id}"

    try:
        vector_store = Chroma(
            collection_name=collection_name,
            embedding_function=getEmbeddings(),
            persist_directory="./chroma_db"
        )

        vector_store.delete_collection()

        return True

    except Exception as error:
        print("Vector Store Delete Error:", error)
        return False