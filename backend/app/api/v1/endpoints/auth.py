from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.user import UserCreate, UserOut, UserLogin, Token
from app.services.auth_service import auth_service
from app.api.deps import get_current_user
from app.models.user import User

router = APIRouter(prefix="/auth", tags=["Authentication & Passengers"])

@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED, summary="Register a new passenger account")
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    """Register a new user account with email, full name, and secure password."""
    return auth_service.register(db, user_in)

@router.post("/login", response_model=Token, summary="Login with email and password")
def login(login_data: UserLogin, db: Session = Depends(get_db)):
    """Authenticate with email and password to receive a JWT access token."""
    user = auth_service.authenticate(db, email=login_data.email, password=login_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user account."
        )
    access_token = auth_service.create_user_token(user)
    return Token(access_token=access_token, token_type="bearer", user=UserOut.model_validate(user))

@router.post("/token", response_model=Token, summary="OAuth2 standard token endpoint (for Swagger UI)")
def login_oauth2(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    """OAuth2 compatible token login, accepts username (email) and password form fields."""
    user = auth_service.authenticate(db, email=form_data.username, password=form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = auth_service.create_user_token(user)
    return Token(access_token=access_token, token_type="bearer", user=UserOut.model_validate(user))

@router.get("/me", response_model=UserOut, summary="Get current logged in user profile")
def get_me(current_user: User = Depends(get_current_user)):
    """Return the profile data for the authenticated user."""
    return current_user

