from typing import Optional, List
from sqlalchemy.orm import Session, selectinload
from sqlalchemy import select
from app.models.alert import AlertSubscription
from app.models.notification import NotificationLog

class AlertRepository:
    def get_by_id(self, db: Session, subscription_id: int) -> Optional[AlertSubscription]:
        stmt = select(AlertSubscription).options(
            selectinload(AlertSubscription.train),
            selectinload(AlertSubscription.user)
        ).where(AlertSubscription.id == subscription_id)
        return db.scalar(stmt)

    def create_subscription(
        self,
        db: Session,
        user_id: int,
        train_id: int,
        station_id: Optional[int],
        threshold: int,
        channel: str,
        phone: Optional[str],
        email: Optional[str]
    ) -> AlertSubscription:
        sub = AlertSubscription(
            user_id=user_id,
            train_id=train_id,
            station_id=station_id,
            delay_threshold_minutes=threshold,
            notification_channel=channel,
            phone_number=phone,
            email=email,
            is_active=True,
        )
        db.add(sub)
        db.commit()
        db.refresh(sub)
        return sub

    def get_user_subscriptions(self, db: Session, user_id: int) -> List[AlertSubscription]:
        stmt = select(AlertSubscription).options(
            selectinload(AlertSubscription.train)
        ).where(AlertSubscription.user_id == user_id).order_by(AlertSubscription.id.desc())
        return list(db.scalars(stmt).all())

    def get_all_active_subscriptions(self, db: Session) -> List[AlertSubscription]:
        stmt = select(AlertSubscription).options(
            selectinload(AlertSubscription.train),
            selectinload(AlertSubscription.user)
        ).where(AlertSubscription.is_active == True)
        return list(db.scalars(stmt).all())

    def delete_subscription(self, db: Session, sub: AlertSubscription) -> None:
        db.delete(sub)
        db.commit()

    def create_notification(
        self,
        db: Session,
        user_id: int,
        train_id: int,
        channel: str,
        title: str,
        message: str,
        status: str = "SENT",
        sub_id: Optional[int] = None
    ) -> NotificationLog:
        log = NotificationLog(
            user_id=user_id,
            train_id=train_id,
            alert_subscription_id=sub_id,
            channel=channel,
            title=title,
            message=message,
            status=status,
        )
        db.add(log)
        db.commit()
        db.refresh(log)
        return log

    def get_user_notifications(self, db: Session, user_id: int, limit: int = 50) -> List[NotificationLog]:
        stmt = select(NotificationLog).options(
            selectinload(NotificationLog.train)
        ).where(NotificationLog.user_id == user_id).order_by(NotificationLog.sent_at.desc()).limit(limit)
        return list(db.scalars(stmt).all())

alert_repo = AlertRepository()
