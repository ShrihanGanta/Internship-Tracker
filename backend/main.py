from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict
from sqlalchemy.orm import Session
from uuid import uuid4

from database import engine, Base, get_db
from models import Application

Base.metadata.create_all(bind=engine)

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


class ApplicationResponse(ApplicationCreate):
    id: str

    model_config = ConfigDict(from_attributes=True)


@app.get("/")
def root():
    return {"message": "InternTrack API is running!"}


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.get(
    "/applications",
    response_model=list[ApplicationResponse]
)
def get_applications(db: Session = Depends(get_db)):
    return db.query(Application).all()


@app.post(
    "/applications",
    response_model=ApplicationResponse,
    status_code=201
)
def create_application(
    data: ApplicationCreate,
    db: Session = Depends(get_db)
):
    application = Application(
        id=str(uuid4()),
        **data.model_dump()
    )

    db.add(application)
    db.commit()
    db.refresh(application)

    return application


@app.put(
    "/applications/{application_id}",
    response_model=ApplicationResponse
)
def update_application(
    application_id: str,
    data: ApplicationCreate,
    db: Session = Depends(get_db)
):
    application = db.query(Application).filter(
        Application.id == application_id
    ).first()

    if not application:
        raise HTTPException(
            status_code=404,
            detail="Application not found"
        )

    for key, value in data.model_dump().items():
        setattr(application, key, value)

    db.commit()
    db.refresh(application)

    return application


@app.delete("/applications/{application_id}")
def delete_application(
    application_id: str,
    db: Session = Depends(get_db)
):
    application = db.query(Application).filter(
        Application.id == application_id
    ).first()

    if not application:
        raise HTTPException(
            status_code=404,
            detail="Application not found"
        )

    db.delete(application)
    db.commit()

    return {"message": "Application deleted"}