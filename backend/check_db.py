from app import create_app
from app.models import User
import sys

app = create_app()
with app.app_context():
    try:
        user = User.query.first()
        if user:
            print(f"Success: Found user {user.username}")
        else:
            print("Success: No users found, but table exists.")
    except Exception as e:
        print(f"Error: {str(e)}", file=sys.stderr)
        sys.exit(1)
