from typing import Optional
from sqlalchemy.orm import Session
from app.models.user import User
from app.schemas.user import UserCreate
from app.repositories.user_repo import user_repo
from app.core.security import verify_password, create_access_token
from fastapi import HTTPException, status

class AuthService:
    def register(self, db: Session, user_in: UserCreate) -> User:
        existing = user_repo.get_by_email(db, user_in.email)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="A user with this email address already exists."
            )
        return user_repo.create(db, user_in)

    def authenticate(self, db: Session, email: str, password: str) -> Optional[User]:
        user = user_repo.get_by_email(db, email)
        if not user:
            return None
        if not verify_password(password, user.hashed_password):
            return None
        return user

    def create_user_token(self, user: User) -> str:
        token_data = {
            "sub": str(user.id),
            "email": user.email,
            "role": user.role,
            "is_superuser": user.is_superuser
        }
        return create_access_token(token_data)

auth_service = AuthService()
