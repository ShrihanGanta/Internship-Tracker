from sqlalchemy import Column, String, DateTime
from sqlalchemy.sql import func

from database import Base


class Application(Base):
    __tablename__ = "applications"

    id = Column(String, primary_key=True, index=True)
    company = Column(String, nullable=False)
    jobTitle = Column(String, nullable=False)
    applicationDate = Column(String, nullable=False)
    status = Column(String, nullable=False, default="Applied")

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )