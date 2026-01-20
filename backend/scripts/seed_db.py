"""
Standalone script to seed database.
Usage: python scripts/seed_db.py
"""
import sys
import os
import asyncio

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.db.mongodb import connect_to_mongo, close_mongo_connection
from app.db.migrations import seed_database, run_migrations


async def main():
    """Main function to seed database."""
    try:
        print("Connecting to MongoDB...")
        await connect_to_mongo()
        
        print("Running migrations...")
        await run_migrations()
        
        print("Seeding database with demo data...")
        await seed_database()
        
        print("\n✅ Database seeded successfully!")
        print("\nDemo user credentials:")
        print("  Email: demo@medtech.com")
        print("  Password: demo123")
        
    except Exception as e:
        print(f"❌ Error: {e}")
        sys.exit(1)
    finally:
        await close_mongo_connection()


if __name__ == "__main__":
    asyncio.run(main())
