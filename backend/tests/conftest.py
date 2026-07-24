import pytest
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app import create_app
from app.config import TestingConfig
from app.extensions import bcrypt, db, socketio
from app.models import Department, Role, RoleName, User
from app.data.platform_seed_data import MINISTERE_EAU, MINISTERE_FINANCES, MINISTERE_SANTE
from app.services.seed_service import seed_reference_data


@pytest.fixture()
def app():
    flask_app = create_app(TestingConfig)
    with flask_app.app_context():
        db.drop_all()
        db.create_all()
        seed_reference_data()
        mef = Department.query.filter_by(name=MINISTERE_FINANCES).first()
        mee = Department.query.filter_by(name=MINISTERE_EAU).first()
        ms = Department.query.filter_by(name=MINISTERE_SANTE).first()
        roles = {r.name: r.id for r in Role.query.all()}
        users = [
            User(
                username="superadmin",
                email="superadmin@test.local",
                password_hash=bcrypt.generate_password_hash("Password123!").decode("utf-8"),
                role_id=roles[RoleName.ADMIN.value],
                department_id=mef.id,
                is_active=True,
            ),
            User(
                username="admin",
                email="admin@test.local",
                password_hash=bcrypt.generate_password_hash("Password123!").decode("utf-8"),
                role_id=roles[RoleName.ADMIN.value],
                department_id=mef.id,
                is_active=True,
            ),
            User(
                username="creator_finance",
                email="creator_finance@test.local",
                password_hash=bcrypt.generate_password_hash("Password123!").decode("utf-8"),
                role_id=roles[RoleName.CREATOR.value],
                department_id=mee.id,
                is_active=True,
            ),
            User(
                username="validator_finance",
                email="validator_finance@test.local",
                password_hash=bcrypt.generate_password_hash("Password123!").decode("utf-8"),
                role_id=roles[RoleName.VALIDATOR.value],
                department_id=mee.id,
                is_active=True,
            ),
            User(
                username="validator_health",
                email="validator_health@test.local",
                password_hash=bcrypt.generate_password_hash("Password123!").decode("utf-8"),
                role_id=roles[RoleName.VALIDATOR.value],
                department_id=ms.id,
                is_active=True,
            ),
        ]
        db.session.add_all(users)
        db.session.commit()
    yield flask_app


@pytest.fixture()
def client(app):
    return app.test_client()


@pytest.fixture()
def socket_client(app):
    return socketio.test_client(app, flask_test_client=app.test_client(), auth={})


def login(client, username, password="Password123!"):
    response = client.post("/api/auth/login", json={"username": username, "password": password})
    payload = response.get_json()
    token = payload["access_token"]
    return {"Authorization": f"Bearer {token}"}, payload["user"]
