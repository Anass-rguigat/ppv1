import logging

import jwt
from flask import request
from flask_jwt_extended import decode_token
from flask_socketio import join_room

from app.models import User

logger = logging.getLogger(__name__)


def register_socket_events(socketio):
    @socketio.on("connect")
    def handle_connect(auth):
        token = (auth or {}).get("token")
        if not token:
            return False
        try:
            payload = decode_token(token)
        except jwt.exceptions.ExpiredSignatureError:
            logger.debug("Socket.IO connect rejected: access token expired (refresh or sign in again)")
            return False
        except jwt.exceptions.PyJWTError as exc:
            logger.debug("Socket.IO connect rejected: invalid token (%s)", exc)
            return False
        user = User.query.get(int(payload["sub"]))
        if not user or not user.is_active:
            return False
        if not user.role:
            return False
        # Room par utilisateur : notifications temps réel (création, lecture, résolution).
        join_room(f"user_{user.id}", sid=request.sid)
