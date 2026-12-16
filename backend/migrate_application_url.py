from sqlalchemy import text
from database import engine

with engine.begin() as connection:
    connection.execute(
        text(
            'ALTER TABLE applications '
            'ADD COLUMN IF NOT EXISTS "applicationUrl" VARCHAR'
        )
    )

print("Application URL migration completed successfully!")