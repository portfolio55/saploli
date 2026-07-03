"""MongoDB connection and shared collections."""
import os
from pathlib import Path
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get("DB_NAME", "test_database")]

# Collections
products = db.products
categories = db.categories
carts = db.carts
orders = db.orders
customers = db.customers
reviews = db.reviews
translations = db.translations
fx_rates = db.fx_rates
payment_transactions = db.payment_transactions
newsletter = db.newsletter
settings = db.settings
promo_codes = db.promo_codes
files = db.files
