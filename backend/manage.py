import click

from app import create_app
from app.services.platform_seed import seed_default_superadmin, seed_platform, seed_reference_data

app = create_app()


@app.cli.command("seed-reference")
def seed_reference():
    seed_reference_data()
    click.echo("Rôles et ministères (départements) enregistrés.")


@app.cli.command("seed-platform")
@click.option("--force", is_flag=True, help="Réinitialise les données démo existantes.")
@click.option("--password", default="Password123!", show_default=True)
def seed_platform_cmd(force, password):
    """Seed unique — utilisateurs, CMS PNE, CNCPP, matrices."""
    result = seed_platform(force=force, password=password)
    click.echo(result.get("message", "OK"))
    click.echo(result)


@app.cli.command("seed-superadmin")
@click.option("--username", required=True)
@click.option("--email", required=True)
@click.option("--password", required=True)
@click.option("--department", default=None, help="Nom du ministère (département).")
def seed_superadmin(username, email, password, department):
    user = seed_default_superadmin(username, email, password, department)
    click.echo(f"Admin ready: {user.username} (id={user.id})")


@app.cli.command("seed-demo-users")
@click.option("--password", default="Password123!", show_default=True)
@click.option(
    "--reset-passwords",
    "reset",
    is_flag=True,
    help="Réinitialise les comptes démo existants.",
)
def seed_demo_users_cmd(password, reset):
    """Comptes démo admin / créateur / validateurs (ministères marocains)."""
    from app.services.platform_seed import seed_demo_users

    result = seed_demo_users(password=password, reset=reset)
    click.echo(f"created: {result['created']}")
    click.echo(f"updated: {result['updated']}")
    click.echo(f"skipped: {result['skipped']}")
