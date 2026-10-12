"""
Script to seed/upsert enriched synthetic datasets into MongoDB Atlas.
Safe execution: replaces/refreshes existing collections with rich test cases.
"""
import os
import sys

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from pymongo import MongoClient
from app.db.seed_data import (
    INITIAL_USERS,
    INITIAL_LAND_RECORDS,
    INITIAL_DEEDS,
    INITIAL_MUTATIONS,
    INITIAL_AUDIT_LOGS
)

from dotenv import load_dotenv

# Load environment variables from backend/.env or root .env
load_dotenv()
load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))
load_dotenv(os.path.join(os.path.dirname(__file__), "..", "..", ".env"))

MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
DB_NAME = os.getenv("MONGODB_DB_NAME", "terratrust")

def seed():
    print(f"Connecting to MongoDB Atlas at: {MONGODB_URI[:35]}...")
    client = MongoClient(MONGODB_URI, serverSelectionTimeoutMS=8000)
    db = client[DB_NAME]

    # Drop existing collections to ensure clean rich state
    db.users.drop()
    db.land_records.drop()
    db.deeds.drop()
    db.mutations.drop()
    db.audit_logs.drop()

    db.users.insert_many(INITIAL_USERS)
    db.land_records.insert_many(INITIAL_LAND_RECORDS)
    db.deeds.insert_many(INITIAL_DEEDS)
    db.mutations.insert_many(INITIAL_MUTATIONS)
    db.audit_logs.insert_many(INITIAL_AUDIT_LOGS)

    print("Successfully seeded enriched data into MongoDB Atlas:")
    print(f"  - Users: {db.users.count_documents({})}")
    print(f"  - Land Records: {db.land_records.count_documents({})}")
    print(f"  - Deeds: {db.deeds.count_documents({})}")
    print(f"  - Mutations: {db.mutations.count_documents({})}")
    print(f"  - Audit Logs: {db.audit_logs.count_documents({})}")

if __name__ == "__main__":
    seed()
