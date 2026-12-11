from langchain_google_genai import GoogleGenerativeAIEmbeddings
from dotenv import load_dotenv

load_dotenv()


def getEmbeddings():
    return GoogleGenerativeAIEmbeddings(
        model="gemini-embedding-001"
    )
