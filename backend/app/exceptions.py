from fastapi import Request, status
from fastapi.responses import JSONResponse
from app.utils.logger import logger

class AppException(Exception):
    def __init__(self, message: str, status_code: int = status.HTTP_500_INTERNAL_SERVER_ERROR):
        self.message = message
        self.status_code = status_code
        super().__init__(self.message)

class CompanyNotFoundException(AppException):
    def __init__(self, ticker: str):
        super().__init__(
            message=f"Company with ticker '{ticker}' was not found.",
            status_code=status.HTTP_404_NOT_FOUND
        )

class YahooFinanceException(AppException):
    def __init__(self, message: str):
        super().__init__(
            message=f"Yahoo Finance service error: {message}",
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

class InvalidRequestException(AppException):
    def __init__(self, message: str):
        super().__init__(
            message=f"Invalid request parameters: {message}",
            status_code=status.HTTP_400_BAD_REQUEST
        )

async def app_exception_handler(request: Request, exc: AppException):
    logger.error(f"AppException on {request.url.path}: {exc.message}")
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.message, "status_code": exc.status_code}
    )

async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled Exception on {request.url.path}: {str(exc)}")
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Internal server error occurred.", "status_code": 500}
    )
