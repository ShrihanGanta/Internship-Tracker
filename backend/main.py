from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from uuid import uuid4

app = FastAPI(title="InternTrack API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ApplicationCreate(BaseModel):
    company: str
    jobTitle: str
    applicationDate: str
    status: str = "Applied"


class Application(ApplicationCreate):
    id: str


applications: list[Application] = []


@app.get("/")
def root():
    return {"message": "InternTrack API is running!"}


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.get("/applications")
def get_applications():
    return applications


@app.post("/applications", status_code=201)
def create_application(data: ApplicationCreate):
    application = Application(
        id=str(uuid4()),
        **data.model_dump()
    )

    applications.append(application)
    return application


@app.put("/applications/{application_id}")
def update_application(
    application_id: str,
    data: ApplicationCreate
):
    for index, application in enumerate(applications):
        if application.id == application_id:
            updated = Application(
                id=application_id,
                **data.model_dump()
            )
            applications[index] = updated
            return updated

    raise HTTPException(
        status_code=404,
        detail="Application not found"
    )


@app.delete("/applications/{application_id}")
def delete_application(application_id: str):
    for index, application in enumerate(applications):
        if application.id == application_id:
            applications.pop(index)
            return {"message": "Application deleted"}

    raise HTTPException(
        status_code=404,
        detail="Application not found"
    )