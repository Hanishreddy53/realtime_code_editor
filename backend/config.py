import os
from dotenv import load_dotenv

load_dotenv()

JWT_SECRET = os.getenv("JWT_SECRET", "codecollab_super_secret_key_2024")
JWT_ALGORITHM = "HS256"
JWT_EXPIRY_HOURS = 24
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./codecollab.db")
