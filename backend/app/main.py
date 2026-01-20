from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from loguru import logger

from app.core.config import settings
from app.core.logging import setup_logging
from app.db.mongodb import connect_to_mongo, close_mongo_connection
from app.db.migrations import run_migrations, seed_database
from app.api.v1.router import api_router
from app.exceptions.handlers import (
    medtech_exception_handler,
    validation_exception_handler,
    http_exception_handler,
    general_exception_handler,
)
from app.exceptions.custom import MedTechException
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan events for FastAPI app."""
    # Startup
    setup_logging()
    logger.info("Starting MedTech Future API...")
    await connect_to_mongo()
    
            # Run migrations and seed data (only in development)
    if settings.is_development:
        try:
            await run_migrations()
            from app.db.mongodb import get_database
            from app.db.collections import Collections
            db = get_database()
            
            # Check if users exist
            user_count = await db[Collections.USERS].count_documents({})
            logger.info(f"Current user count in database: {user_count}")
            
            # Check if database is empty (no products)
            product_count = await db[Collections.PRODUCTS].count_documents({})
            logger.info(f"Current product count in database: {product_count}")
            
            # Seed users if they don't exist
            if user_count == 0:
                logger.info("No users found, seeding users...")
                from app.db.migrations import seed_users
                await seed_users(db)
            else:
                # Check if demo and admin users exist
                demo_user = await db[Collections.USERS].find_one({"email": "demo@medtech.com"})
                admin_user = await db[Collections.USERS].find_one({"email": "admin@medtech.com"})
                
                if not demo_user or not admin_user:
                    logger.info("Demo or admin user missing, seeding users...")
                    from app.db.migrations import seed_users
                    await seed_users(db)
                else:
                    # Update password hashes to ensure they're correct
                    from app.db.migrations import seed_users
                    await seed_users(db)
            
            # Seed products if database is empty
            if product_count == 0:
                logger.info("Database is empty, seeding demo data...")
                try:
                    from app.db.migrations import seed_database
                    await seed_database()
                    # Verify seeding
                    new_count = await db[Collections.PRODUCTS].count_documents({})
                    logger.info(f"After seeding, product count: {new_count}")
                    if new_count == 0:
                        logger.error("Seeding completed but no products found! This is a problem.")
                except Exception as seed_error:
                    logger.error(f"Error during seeding: {seed_error}")
                    import traceback
                    logger.error(traceback.format_exc())
            else:
                logger.info(f"Database already has {product_count} products, skipping seed")
        except Exception as e:
            logger.error(f"Failed to run migrations/seed: {e}")
            import traceback
            logger.error(traceback.format_exc())
    
    logger.info("API started successfully")
    yield
    # Shutdown
    logger.info("Shutting down MedTech Future API...")
    await close_mongo_connection()
    logger.info("API shut down successfully")


app = FastAPI(
    title=settings.project_name,
    version=settings.project_version,
    description="API for MedTech Future - Medical Equipment E-commerce",
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if settings.is_development else [],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Exception handlers
app.add_exception_handler(MedTechException, medtech_exception_handler)
app.add_exception_handler(RequestValidationError, validation_exception_handler)
app.add_exception_handler(StarletteHTTPException, http_exception_handler)
app.add_exception_handler(Exception, general_exception_handler)

# Include routers
app.include_router(api_router, prefix=settings.api_v1_prefix)


@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "message": "Welcome to MedTech Future API",
        "version": settings.project_version,
        "docs": "/docs",
    }


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy"}
