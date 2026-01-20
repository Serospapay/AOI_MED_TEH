from fastapi import APIRouter, Depends
from app.api.deps import get_db, get_current_user
from app.services.auth_service import AuthService
from app.models.user import UserCreate, UserLogin, UserResponse, TokenResponse, UserUpdate
from motor.motor_asyncio import AsyncIOMotorDatabase

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=UserResponse, status_code=201)
async def register(
    user: UserCreate,
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Register a new user."""
    service = AuthService(db)
    return await service.register(user)


@router.post("/login", response_model=TokenResponse)
async def login(
    credentials: UserLogin,
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Authenticate user and get access token."""
    service = AuthService(db)
    return await service.login(credentials)


@router.get("/me", response_model=UserResponse)
async def get_me(
    current_user: UserResponse = Depends(get_current_user),
):
    """Get current user profile."""
    return current_user


@router.patch("/me", response_model=UserResponse)
async def update_profile(
    user: UserUpdate,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Update current user profile."""
    service = AuthService(db)
    return await service.update_profile(current_user.id, user)
