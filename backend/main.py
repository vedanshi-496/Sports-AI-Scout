import os
import certifi
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from crewai import Agent, Process, Task, Crew, LLM
import asyncio

# SSL Fix
os.environ['SSL_CERT_FILE'] = certifi.where()
os.environ["OPENAI_API_KEY"] = os.getenv(
    "OPENROUTER_API_KEY",
    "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"
)

app = FastAPI(title="Sports AI Scout API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class QueryRequest(BaseModel):
    query: str

def build_llm():
    return LLM(
        model="openrouter/openai/gpt-3.5-turbo",
        base_url="https://openrouter.ai/api/v1",
        api_key=os.getenv("OPENAI_API_KEY"),
        temperature=0.5,
        default_headers={
            "HTTP-Referer": "http://localhost",
            "X-Title": "crew-ai-project"
        }
    )

def run_crew(query: str) -> str:
    llm = build_llm()
    researcher = Agent(
        role="Sports Data Scout",
        goal="Predict match outcomes and answer sports questions accurately",
        backstory=(
            "You are an elite football analytics expert with 20 years of experience "
            "studying team formations, player statistics, tournament history, and "
            "psychological dynamics of championship matches."
        ),
        llm=llm,
        verbose=False,
        max_iter=2,
        max_rpm=2,
        allow_delegation=False,
    )
    research_task = Task(
        description=(
            f"{query}\n\n"
            "Provide a well-reasoned, insightful analysis in 3-5 sentences. "
            "Be specific about teams, players, and statistics where relevant."
        ),
        expected_output="A concise, expert sports analysis or prediction.",
        agent=researcher,
    )
    crew = Crew(
        agents=[researcher],
        tasks=[research_task],
        verbose=False,
        process=Process.sequential,
    )
    result = crew.kickoff()
    return str(result)

@app.get("/")
def root():
    return {"status": "Sports AI Scout API is live 🏆"}

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/predict")
async def predict(request: QueryRequest):
    loop = asyncio.get_event_loop()
    try:
        result = await loop.run_in_executor(None, run_crew, request.query)
        return {"success": True, "result": result, "query": request.query}
    except Exception as e:
        return {"success": False, "error": str(e), "query": request.query}