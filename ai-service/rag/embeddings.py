from langchain_google_genai import GoogleGenerativeAIEmbeddings
from dotenv import load_dotenv

load_dotenv()


def getEmbeddings():
    return GoogleGenerativeAIEmbeddings(
        model="gemini-embedding-001",
        batch_size=50,
        max_retries=6,
        retry_min_seconds=5,
        retry_max_seconds=60
    )
