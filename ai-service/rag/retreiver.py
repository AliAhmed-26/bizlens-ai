def createRetriever(vector_store):
    retreiver = vector_store.as_retriever(
        search_kwargs={"k":3}
    )

    return retreiver