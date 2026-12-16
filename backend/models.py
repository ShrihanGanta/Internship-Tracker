from sqlalchemy import Column, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from database import Base


class Application(Base):
    __tablename__ = "applications"

    user_id = Column(
        String,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    owner = relationship(
        "User",
        back_populates="applications"
    )

    id = Column(String, primary_key=True, index=True)
    company = Column(String, nullable=False)
    jobTitle = Column(String, nullable=False)
    applicationDate = Column(String, nullable=False)
    status = Column(String, nullable=False, default="Applied")
    applicationUrl = Column(String, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True)
    email = Column(String, unique=True, nullable=False, index=True)
    hashed_password = Column(String, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    applications = relationship(
        "Application",
        back_populates="owner",
        cascade="all, delete-orphan"
    )