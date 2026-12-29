import base64
import os
import smtplib
import ssl
from email.message import EmailMessage
from email.utils import formataddr


def send_email(recipient: str, base64_image: str) -> None:
    image = base64.b64decode(base64_image.partition(",")[2], validate=True)
    if not image.startswith(b"\x89PNG\r\n\x1a\n"):
        raise ValueError("Not a PNG")

    sender = os.getenv("GMAIL_USER")
    password = os.getenv("GMAIL_APP_PASSWORD")
    if not sender or not password:
        raise RuntimeError("Email is not configured")
    msg = EmailMessage()
    msg["Subject"] = "Your music receipt"
    msg["From"] = formataddr(("Musicotherapy", sender))
    msg["To"] = recipient
    msg.set_content("Your Musicotherapy prescription is attached. Take one song a day, or all at once.")
    msg.add_attachment(image, maintype="image", subtype="png", filename="receipt.png")

    with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=15, context=ssl.create_default_context()) as server:
        server.login(sender, password)
        server.send_message(msg)
