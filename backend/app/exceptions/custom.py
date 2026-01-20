"""Custom exceptions for the application."""


class MedTechException(Exception):
    """Base exception for MedTech Future application."""

    def __init__(self, message: str, status_code: int = 500):
        self.message = message
        self.status_code = status_code
        super().__init__(self.message)


class NotFoundError(MedTechException):
    """Resource not found exception."""

    def __init__(self, resource: str, identifier: str = ""):
        message = f"{resource} not found"
        if identifier:
            message += f": {identifier}"
        super().__init__(message, status_code=404)


class ValidationError(MedTechException):
    """Validation error exception."""

    def __init__(self, message: str):
        super().__init__(message, status_code=422)


class AuthenticationError(MedTechException):
    """Authentication error exception."""

    def __init__(self, message: str = "Authentication failed"):
        super().__init__(message, status_code=401)


class AuthorizationError(MedTechException):
    """Authorization error exception."""

    def __init__(self, message: str = "Insufficient permissions"):
        super().__init__(message, status_code=403)


class ConflictError(MedTechException):
    """Conflict error exception (e.g., duplicate resource)."""

    def __init__(self, message: str):
        super().__init__(message, status_code=409)
