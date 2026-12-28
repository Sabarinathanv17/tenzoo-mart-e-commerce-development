from dotenv import load_dotenv
from pymongo import MongoClient
from pymongo.errors import PyMongoError
import os
import logging
from typing import Optional

load_dotenv()

logger = logging.getLogger(__name__)

# Configuration
MONGO_URI = os.getenv("MONGO_URI")
MONGO_DB = os.getenv("MONGO_DB", "tenzoo435")

# Initialized below; may be None if configuration is missing or connection fails
client: Optional[MongoClient] = None
db = None

if not MONGO_URI:
	logger.warning("MONGO_URI is not set; MongoDB client will not be initialized.")
else:
	try:
		client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
		# ping to force immediate connection check
		client.admin.command("ping")
		db = client[MONGO_DB]
	except PyMongoError:
		logger.exception("Failed to connect to MongoDB; client set to None")


def get_client() -> Optional[MongoClient]:
	"""Return the MongoClient instance or None if not initialized."""
	return client


def get_db():
	"""Return the selected database or raise RuntimeError if not initialized."""
	if db is None:
		raise RuntimeError("MongoDB is not initialized. Set MONGO_URI appropriately.")
	return db


def close_client() -> None:
	"""Close the MongoClient if it's open."""
	global client
	if client is not None:
		try:
			client.close()
		finally:
			client = None


__all__ = ["get_client", "get_db", "close_client"]