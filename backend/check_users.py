from app import create_app
from app.models import User
import sys

app = create_app()
with app.app_context():
    try:
        users = User.query.all()
        for u in users:
            print(f"User: {u.username}, token_version: {u.token_version}")
    except Exception as e:
        print(f"Error: {str(e)}", file=sys.stderr)
        sys.exit(1)
