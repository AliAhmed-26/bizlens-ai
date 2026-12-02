from langchain_google_genai import ChatGoogleGenerativeAI
from dotenv import load_dotenv
from langchain_core.prompts import ChatPromptTemplate
from app.services.llm import model, parser
from rag.retreiver import createRetriever
from rag.vectorStore import loadVectorStore

load_dotenv()

prompt = ChatPromptTemplate.from_messages(
[
    (
        "system",
        """You are BizLens AI, an AI business analyst.
        Answer the user's question using only the
        provided business data.
        If the answer is not available in the context,
        clearly say that the information is unavailable.
        Context:
        {context}
        """
    ),
    (
        "human", "{question}"
    )
]
)

chain = prompt | model | parser


def generateAnswer(question, business_id):
    retriever = createRetriever(loadVectorStore(business_id))
    docs = retriever.invoke(question)

    context = "\n\n".join(
        doc.page_content for doc in docs
    )

    response = chain.invoke({
        "context": context,
        "question": question
    })

    sources = []

    sources = []

    for doc in docs:
        sources.append({
            "business_id": doc.metadata.get("business_id"),
            "row_number": doc.metadata.get("row_number"),
            "content": doc.page_content
        })

    return {
        "response": response,
        "sources": sources
    }

print(generateAnswer("Ahmed khan buy what", 9));