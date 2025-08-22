import telegram

# User-provided credentials
TELEGRAM_TOKEN = '8226837720:AAGbaDJM1RqqZDA17cv6zwkb1hCrZAv-Jzk'
TELEGRAM_CHAT_ID = '-1002939755592'

async def send_telegram_message(message: str):
    """
    Sends a message to the configured Telegram chat.

    Args:
        message (str): The text message to send.

    Returns:
        bool: True if the message was sent successfully, False otherwise.
    """
    if not TELEGRAM_TOKEN or not TELEGRAM_CHAT_ID:
        print("Telegram token or chat ID is not configured. Skipping message.")
        return False

    try:
        bot = telegram.Bot(token=TELEGRAM_TOKEN)
        await bot.send_message(chat_id=TELEGRAM_CHAT_ID, text=message)
        print(f"Successfully sent message to Telegram chat {TELEGRAM_CHAT_ID}")
        return True
    except Exception as e:
        print(f"Failed to send Telegram message: {e}")
        return False
