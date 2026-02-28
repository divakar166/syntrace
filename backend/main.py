from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from tracer import run_trace

app = FastAPI(title="Syntrace Backend")

# We use open CORS for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ExecuteRequest(BaseModel):
    code: str
    language: str

@app.post("/api/execute")
def execute_code(request: ExecuteRequest):
    if request.language.lower() != "python":
        raise HTTPException(
            status_code=400, 
            detail="Only Python is supported by the backend execution engine."
        )
    
    result = run_trace(request.code)
    return result

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
