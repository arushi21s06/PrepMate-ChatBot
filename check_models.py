from google import genai
from dotenv import load_dotenv
import os

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)

MODEL_NAME = "gemini-3.6-flash"

try:
    response = client.models.generate_content(
        model=MODEL_NAME,
        contents="Say hello in one sentence."
    )

    print("\nMODEL:", MODEL_NAME)
    print("RESPONSE:", response.text)

except Exception as e:
    print("\nMODEL:", MODEL_NAME)
    print("ERROR:", e)