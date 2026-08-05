import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.config import settings
from app.utils.logger import logger

def send_otp_email(to_email: str, otp_code: str) -> None:
    """
    Sends a 6-digit OTP verification code to the recipient via SMTP.
    If SMTP credentials or host are not configured, logs the OTP to console.
    """
    subject = f"{otp_code} is your Investor View verification code"
    
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <style>
            body {{ font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #0A0A0A; color: #FFFFFF; margin: 0; padding: 40px 20px; }}
            .container {{ max-width: 480px; margin: 0 auto; background-color: #171717; border: 1px solid #2A2A2A; border-radius: 12px; padding: 32px; text-align: center; }}
            .logo {{ font-size: 20px; font-weight: bold; color: #22C55E; margin-bottom: 24px; letter-spacing: -0.5px; }}
            .title {{ font-size: 18px; font-weight: 600; color: #FFFFFF; margin-bottom: 12px; }}
            .subtitle {{ font-size: 13px; color: #808080; margin-bottom: 24px; line-height: 1.5; }}
            .otp-box {{ background-color: #0A0A0A; border: 1px solid #2A2A2A; border-radius: 8px; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #22C55E; padding: 16px; margin-bottom: 24px; }}
            .footer {{ font-size: 11px; color: #666666; margin-top: 24px; border-top: 1px solid #2A2A2A; padding-top: 16px; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="logo">TrendingUp Investor View</div>
            <div class="title">Your Verification Code</div>
            <div class="subtitle">Enter the following 6-digit code to sign in to your Investor View account. This code expires in 5 minutes.</div>
            <div class="otp-box">{otp_code}</div>
            <div class="subtitle">If you did not request this code, please ignore this email.</div>
            <div class="footer">&copy; Investor View. All rights reserved.</div>
        </div>
    </body>
    </html>
    """

    # Check if SMTP configuration is present
    if not settings.SMTP_HOST or not settings.SMTP_USERNAME:
        logger.info(f"========== DEV SMTP FALLBACK ==========")
        logger.info(f"Recipient: {to_email}")
        logger.info(f"OTP Code:  {otp_code}")
        logger.info(f"=======================================")
        return

    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = settings.EMAIL_FROM
        msg["To"] = to_email

        text_content = f"Your Investor View verification code is: {otp_code}\n\nThis code will expire in 5 minutes."
        msg.attach(MIMEText(text_content, "plain"))
        msg.attach(MIMEText(html_content, "html"))

        if settings.SMTP_PORT == 465:
            with smtplib.SMTP_SSL(settings.SMTP_HOST, settings.SMTP_PORT) as server:
                server.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD)
                server.sendmail(settings.EMAIL_FROM, [to_email], msg.as_string())
        else:
            with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
                server.starttls()
                server.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD)
                server.sendmail(settings.EMAIL_FROM, [to_email], msg.as_string())
                
        logger.info(f"Successfully sent OTP email to {to_email}")

    except Exception as e:
        logger.error(f"Failed to send email via SMTP to {to_email}: {str(e)}")
        # Log to console so login flow is accessible in development even if SMTP fails
        logger.info(f"========== DEV SMTP FALLBACK (AFTER EXCEPTION) ==========")
        logger.info(f"Recipient: {to_email}")
        logger.info(f"OTP Code:  {otp_code}")
        logger.info(f"========================================================")
