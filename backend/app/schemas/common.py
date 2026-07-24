from marshmallow import Schema, fields, validate


class ClientContextSchema(Schema):
    """Contexte facultatif envoyé par le navigateur lors de la connexion."""

    timezone = fields.String(required=False, validate=validate.Length(max=80))
    languages = fields.String(required=False, validate=validate.Length(max=300))
    screen_width = fields.Integer(required=False)
    screen_height = fields.Integer(required=False)
    viewport_width = fields.Integer(required=False)
    viewport_height = fields.Integer(required=False)
    color_depth = fields.Integer(required=False)
    hardware_concurrency = fields.Integer(required=False)
    device_memory = fields.Float(required=False)
    platform = fields.String(required=False, validate=validate.Length(max=120))
    referrer = fields.String(required=False, validate=validate.Length(max=2048))
    connection_effective_type = fields.String(required=False, validate=validate.Length(max=32))


class LoginSchema(Schema):
    username = fields.String(required=True, validate=validate.Length(min=3, max=80))
    password = fields.String(required=True, validate=validate.Length(min=8, max=128))
    client_context = fields.Nested(ClientContextSchema, required=False)


class UserCreateSchema(Schema):
    username = fields.String(required=True, validate=validate.Length(min=3, max=80))
    full_name = fields.String(required=False, validate=validate.Length(max=120))
    email = fields.Email(required=True)
    password = fields.String(required=True, validate=validate.Length(min=12, max=128))
    role_id = fields.Integer(required=True)
    department_id = fields.Integer(required=True)


class UserUpdateSchema(Schema):
    username = fields.String(required=False, validate=validate.Length(min=3, max=80))
    full_name = fields.String(required=False, allow_none=True, validate=validate.Length(max=120))
    email = fields.Email(required=False)
    role_id = fields.Integer(required=False)
    department_id = fields.Integer(required=False)


class UserStatusSchema(Schema):
    is_active = fields.Boolean(required=True)


class RoleCreateSchema(Schema):
    name = fields.String(required=True, validate=validate.Length(min=2, max=80))
    description = fields.String(required=False)


class RoleUpdateSchema(Schema):
    name = fields.String(required=False, validate=validate.Length(min=2, max=80))
    description = fields.String(required=False)


class RoleStatusSchema(Schema):
    is_active = fields.Boolean(required=True)


class ArchiveSchema(Schema):
    is_archived = fields.Boolean(required=True)


class DepartmentCreateSchema(Schema):
    name = fields.String(required=True, validate=validate.Length(min=2, max=512))
    abbr = fields.String(required=False, validate=validate.Length(min=2, max=16))


class DepartmentUpdateSchema(Schema):
    name = fields.String(required=False, validate=validate.Length(min=2, max=512))
    abbr = fields.String(required=False, validate=validate.Length(min=2, max=16))
    is_archived = fields.Boolean(required=False)
