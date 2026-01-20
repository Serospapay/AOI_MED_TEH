"""
Script to seed database with demo data.
Run with: python -m app.db.seed
"""
import asyncio
from app.db.mongodb import connect_to_mongo, close_mongo_connection
from app.db.migrations import seed_database, run_migrations


async def main():
    """Main function to seed database."""
    try:
        await connect_to_mongo()
        await run_migrations()
        await seed_database()
    finally:
        await close_mongo_connection()


if __name__ == "__main__":
    asyncio.run(main())
