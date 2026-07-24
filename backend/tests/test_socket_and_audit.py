from app.extensions import db
from app.models import AuditLog


def test_audit_log_immutable(app):
    with app.app_context():
        row = AuditLog(user_id=1, action="create", entity_type="x", entity_id="1")
        db.session.add(row)
        db.session.commit()
        row.action = "mutated"
        raised = False
        try:
            db.session.commit()
        except ValueError:
            raised = True
            db.session.rollback()
        assert raised
