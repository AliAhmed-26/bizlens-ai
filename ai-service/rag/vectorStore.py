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
