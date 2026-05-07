from fastapi import FastAPI
from pydantic import BaseModel
from dotenv import load_dotenv
from langchain_ollama import ChatOllama
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import Chroma

load_dotenv()

app = FastAPI()

CHROMA_PATH = "chroma_db"
embedding_model = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2"
)

vector_store = Chroma(
    persist_directory=CHROMA_PATH,
    embedding_function=embedding_model
)

llm = ChatOllama(
    model="llama3"
)

class ChatRequest(BaseModel):
    question: str

@app.post("/api/chat")
async def chat(request: ChatRequest):

    question = request.question

    # Retrieve docs
    docs = vector_store.similarity_search(question, k=4)

    context = "\n\n".join([doc.page_content for doc in docs])

    sources = list(set([
        doc.metadata.get("source", "Unknown")
        for doc in docs
    ]))

    prompt = f"""
You are an internal company AI assistant.

Answer ONLY from the provided context.

If the answer is not in the context, say:
"I don't have that information in the company documents."

Context:
{context}

Question:
{question}
"""

    response = llm.invoke(prompt)

    return {
        "answer": response.content,
        "sources": sources
    }