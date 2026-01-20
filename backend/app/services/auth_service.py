from typing import Optional
from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorDatabase
from loguru import logger
from app.db.collections import Collections
from app.models.user import UserCreate, UserUpdate, UserResponse, UserLogin, TokenResponse
from app.schemas.user import user_to_dict, user_from_dict, user_update_to_dict
from app.core.security import verify_password, create_access_token, get_password_hash
from app.exceptions.custom import NotFoundError, AuthenticationError, ConflictError
from datetime import timedelta
from app.core.config import settings


class AuthService:
    """Service for authentication operations."""

    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db
        self.collection = db[Collections.USERS]

    async def register(self, user: UserCreate) -> UserResponse:
        """Register a new user."""
        try:
            # Check if email already exists
            existing = await self.collection.find_one({"email": user.email})
            if existing:
                raise ConflictError(f"User with email '{user.email}' already exists")

            doc = user_to_dict(user)
            result = await self.collection.insert_one(doc)
            created = await self.collection.find_one({"_id": result.inserted_id})
            return user_from_dict(created)

        except Exception as e:
            logger.error(f"Error registering user: {e}")
            raise

    async def login(self, credentials: UserLogin) -> TokenResponse:
        """Authenticate user and return access token."""
        user_doc = await self.collection.find_one({"email": credentials.email})
        if not user_doc:
            raise AuthenticationError("Invalid email or password")

        if not verify_password(credentials.password, user_doc.get("hashed_password", "")):
            raise AuthenticationError("Invalid email or password")

        if not user_doc.get("is_active", True):
            raise AuthenticationError("User account is inactive")

        # Create access token
        access_token_expires = timedelta(minutes=settings.access_token_expire_minutes)
        access_token = create_access_token(
            data={"sub": str(user_doc["_id"]), "email": user_doc["email"]},
            expires_delta=access_token_expires,
        )

        return TokenResponse(access_token=access_token)

    async def get_current_user(self, user_id: str) -> UserResponse:
        """Get current user by ID."""
        if not ObjectId.is_valid(user_id):
            raise NotFoundError("User", user_id)

        user_doc = await self.collection.find_one({"_id": ObjectId(user_id)})
        if not user_doc:
            raise NotFoundError("User", user_id)

        return user_from_dict(user_doc)

    async def get_by_email(self, email: str) -> Optional[UserResponse]:
        """Get user by email."""
        user_doc = await self.collection.find_one({"email": email})
        if not user_doc:
            return None
        return user_from_dict(user_doc)

    async def update_profile(self, user_id: str, user: UserUpdate) -> UserResponse:
        """Update user profile."""
        if not ObjectId.is_valid(user_id):
            raise NotFoundError("User", user_id)

        # Check email uniqueness if provided
        if user.email:
            existing = await self.collection.find_one(
                {"email": user.email, "_id": {"$ne": ObjectId(user_id)}}
            )
            if existing:
                raise ConflictError(f"User with email '{user.email}' already exists")

        update_data = user_update_to_dict(user)
        if not update_data:
            return await self.get_current_user(user_id)

        result = await self.collection.update_one(
            {"_id": ObjectId(user_id)}, {"$set": update_data}
        )

        if result.matched_count == 0:
            raise NotFoundError("User", user_id)

        return await self.get_current_user(user_id)
