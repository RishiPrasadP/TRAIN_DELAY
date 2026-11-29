import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base

class NotificationLog(Base):
    __tablename__ = "notification_logs"

    id = Column(Integer, primary_key=True, index=True)
    alert_subscription_id = Column(Integer, ForeignKey("alert_subscriptions.id", ondelete="SET NULL"), nullable=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    train_id = Column(Integer, ForeignKey("trains.id", ondelete="CASCADE"), nullable=False, index=True)
    channel = Column(String(50), default="in_app", nullable=False)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    status = Column(String(50), default="SENT", nullable=False)  # SENT, FAILED, SKIPPED
    error_detail = Column(Text, nullable=True)
    sent_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow, nullable=False, index=True)

    subscription = relationship("AlertSubscription", back_populates="notifications")
    user = relationship("User", back_populates="notifications")
    train = relationship("Train")
