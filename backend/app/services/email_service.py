import smtplib
import traceback
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.config import settings
from app.utils.logger import logger

def send_otp_email(to_email: str, otp_code: str) -> None:
    """
    Sends a 6-digit OTP verification code to the recipient via SMTP (Gmail compatible).
    
    Behavior:
    - If SMTP credentials are missing (dev mode), logs the OTP to console.
    - If SMTP credentials exist, ALWAYS attempts SMTP delivery. Raises a RuntimeError
      if delivery fails so errors are logged and surfaced appropriately.
    """
    subject = "Your Investor View Verification Code"
    
    text_content = (
        f"Your Investor View verification code is: {otp_code}\n\n"
        f"This code will expire in 5 minutes.\n"
        f"Do not share this code with anyone.\n\n"
        f"— Investor View Team"
    )

    html_content = f"""<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Your Investor View Verification Code</title>
    <style>
        body {{
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            background-color: #0A0A0A;
            color: #FFFFFF;
            margin: 0;
            padding: 40px 20px;
            -webkit-font-smoothing: antialiased;
        }}
        .container {{
            max-width: 460px;
            margin: 0 auto;
            background-color: #171717;
            border: 1px solid #2A2A2A;
            border-radius: 16px;
            padding: 36px 28px;
            text-align: center;
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5);
        }}
        .brand {{
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-size: 20px;
            font-weight: 800;
            color: #22C55E;
            margin-bottom: 24px;
            letter-spacing: -0.5px;
        }}
        .title {{
            font-size: 18px;
            font-weight: 700;
            color: #FFFFFF;
            margin-bottom: 8px;
        }}
        .subtitle {{
            font-size: 13px;
            color: #808080;
            margin-bottom: 28px;
            line-height: 1.5;
        }}
        .otp-box {{
            background-color: #0A0A0A;
            border: 1px solid #22C55E;
            border-radius: 12px;
            font-size: 36px;
            font-weight: 800;
            font-family: 'Courier New', Courier, monospace;
            letter-spacing: 10px;
            color: #22C55E;
            padding: 20px 12px;
            margin-bottom: 24px;
            box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.6);
        }}
        .notice {{
            font-size: 12px;
            color: #A3A3A3;
            margin-bottom: 16px;
            line-height: 1.5;
        }}
        .warning {{
            display: inline-block;
            background-color: rgba(239, 68, 68, 0.1);
            border: 1px solid rgba(239, 68, 68, 0.3);
            color: #EF4444;
            font-size: 11px;
            font-weight: 600;
            padding: 8px 14px;
            border-radius: 8px;
            margin-bottom: 24px;
        }}
        .footer {{
            font-size: 11px;
            color: #666666;
            border-top: 1px solid #2A2A2A;
            padding-top: 20px;
            margin-top: 12px;
        }}
    </style>
</head>
<body>
    <div class="container">
        <div class="brand">TrendingUp Investor View</div>
        <div class="title">Verification Code</div>
        <div class="subtitle">Use the 6-digit verification code below to complete your login to Investor View.</div>
        
        <div class="otp-box">{otp_code}</div>
        
        <div class="notice">This code is valid for <strong>5 minutes</strong>.</div>
        <div class="warning">⚠️ Do not share this code with anyone.</div>
        
        <div class="footer">
            If you did not request this verification code, please ignore this email.<br>
            &copy; Investor View. All rights reserved.
        </div>
    </div>
</body>
</html>"""

    # Check if SMTP credentials exist
    if not settings.is_smtp_configured:
        logger.info("========== DEV SMTP FALLBACK (SMTP Credentials Missing) ==========")
        logger.info(f"Recipient: {to_email}")
        logger.info(f"OTP Code:  {otp_code}")
        logger.info("=================================================================")
        return

    # Attempt production SMTP sending
    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = settings.EMAIL_FROM or settings.SMTP_USERNAME
        msg["To"] = to_email

        msg.attach(MIMEText(text_content, "plain"))
        msg.attach(MIMEText(html_content, "html"))

        sender_address = settings.EMAIL_FROM or settings.SMTP_USERNAME

        if settings.SMTP_PORT == 465:
            with smtplib.SMTP_SSL(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as server:
                server.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD)
                server.sendmail(sender_address, [to_email], msg.as_string())
        else:
            with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as server:
                server.starttls()
                server.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD)
                server.sendmail(sender_address, [to_email], msg.as_string())

        logger.info(f"Successfully sent OTP email via SMTP to {to_email}")

    except Exception as e:
        logger.error(f"Failed to deliver OTP email via SMTP to {to_email}: {str(e)}")
        logger.error(traceback.format_exc())
        raise RuntimeError(f"Failed to deliver OTP email via SMTP: {str(e)}")
