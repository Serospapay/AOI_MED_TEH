from typing import Optional
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from loguru import logger
from app.core.config import settings
from app.db.collections import Collections


class MongoDB:
    """MongoDB connection manager."""

    client: Optional[AsyncIOMotorClient] = None
    database: Optional[AsyncIOMotorDatabase] = None


mongodb = MongoDB()


async def connect_to_mongo() -> None:
    """Connect to MongoDB."""
    try:
        logger.info(f"Connecting to MongoDB: {settings.mongodb_url}")
        mongodb.client = AsyncIOMotorClient(settings.mongodb_url)
        mongodb.database = mongodb.client[settings.mongodb_database]

        # Test connection
        await mongodb.client.admin.command("ping")
        logger.info(f"Successfully connected to MongoDB: {settings.mongodb_database}")

        # Create indexes
        await create_indexes()

    except Exception as e:
        logger.error(f"Failed to connect to MongoDB: {e}")
        logger.error(f"MongoDB URL: {settings.mongodb_url}")
        logger.error(f"Database: {settings.mongodb_database}")
        import traceback
        logger.error(traceback.format_exc())
        raise


async def close_mongo_connection() -> None:
    """Close MongoDB connection."""
    if mongodb.client:
        mongodb.client.close()
        logger.info("MongoDB connection closed")


async def create_indexes() -> None:
    """Create database indexes for better performance."""
    try:
        db = mongodb.database

        # Products indexes
        await db[Collections.PRODUCTS].create_index("name")
        await db[Collections.PRODUCTS].create_index("category_id")
        await db[Collections.PRODUCTS].create_index("price")
        await db[Collections.PRODUCTS].create_index([("name", "text"), ("description", "text")])

        # Categories index
        await db[Collections.CATEGORIES].create_index("slug", unique=True)

        # Users indexes
        await db[Collections.USERS].create_index("email", unique=True)

        # Orders indexes
        await db[Collections.ORDERS].create_index("user_id")
        await db[Collections.ORDERS].create_index("created_at")

        logger.info("Database indexes created successfully")

    except Exception as e:
        logger.warning(f"Failed to create some indexes: {e}")


def get_database() -> AsyncIOMotorDatabase:
    """Get MongoDB database instance."""
    if mongodb.database is None:
        raise RuntimeError("MongoDB not connected")
    return mongodb.database
