import os
from typing import Optional

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, HttpUrl, field_validator
from sqlalchemy.orm import Session
from uuid import uuid4

from database import engine, Base, get_db
from models import Application, User
from routes_auth import router as auth_router
from dependencies import get_current_user

Base.metadata.create_all(bind=engine)

app = FastAPI(title="InternTrack API")

allowed_origins = os.getenv(
    "ALLOWED_ORIGINS", "http://localhost:3000"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in allowed_origins],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)


class ApplicationCreate(BaseModel):
    company: str
    jobTitle: str
    applicationDate: str
    status: str = "Applied"
    applicationUrl: Optional[str] = None

    @field_validator("applicationUrl", mode="before")
    @classmethod
    def validate_application_url(cls, value):
        if value is None:
            return None

        if isinstance(value, str) and not value.strip():
            return None

        return str(HttpUrl(value))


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
def get_applications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Application).filter(
        Application.user_id == current_user.id
    ).all()


@app.post(
    "/applications",
    response_model=ApplicationResponse,
    status_code=201
)
def create_application(
    data: ApplicationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    application = Application(
        id=str(uuid4()),
        user_id=current_user.id,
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
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    application = db.query(Application).filter(
        Application.id == application_id,
        Application.user_id == current_user.id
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
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    application = db.query(Application).filter(
        Application.id == application_id,
        Application.user_id == current_user.id
    ).first()

    if not application:
        raise HTTPException(
            status_code=404,
            detail="Application not found"
        )

    db.delete(application)
    db.commit()

    return {"message": "Application deleted"}