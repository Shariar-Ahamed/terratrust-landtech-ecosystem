import copy
from typing import Dict, List, Any, Optional
from pymongo import MongoClient
from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError
from app.core.config import settings
from app.db.seed_data import (
    INITIAL_USERS,
    INITIAL_LAND_RECORDS,
    INITIAL_DEEDS,
    INITIAL_MUTATIONS,
    INITIAL_AUDIT_LOGS
)

class InMemoryCollection:
    def __init__(self, seed_data: List[Dict[str, Any]], id_field: str = "_id"):
        self.data: List[Dict[str, Any]] = copy.deepcopy(seed_data)
        self.id_field = id_field

    def find(self, query: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        if not query:
            return copy.deepcopy(self.data)
        results = []
        for item in self.data:
            match = True
            for k, v in query.items():
                if item.get(k) != v:
                    match = False
                    break
            if match:
                results.append(copy.deepcopy(item))
        return results

    def find_one(self, query: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        results = self.find(query)
        return results[0] if results else None

    def insert_one(self, doc: Dict[str, Any]):
        new_doc = copy.deepcopy(doc)
        self.data.append(new_doc)
        return type("InsertResult", (), {"inserted_id": new_doc.get(self.id_field, str(len(self.data)))})()

    def update_one(self, query: Dict[str, Any], update: Dict[str, Any]):
        target = self.find_one(query)
        if target:
            # find index
            for idx, item in enumerate(self.data):
                match = True
                for k, v in query.items():
                    if item.get(k) != v:
                        match = False
                        break
                if match:
                    if "$set" in update:
                        self.data[idx].update(update["$set"])
                    else:
                        self.data[idx].update(update)
                    break
        return type("UpdateResult", (), {"modified_count": 1 if target else 0})()

    def count_documents(self, query: Optional[Dict[str, Any]] = None) -> int:
        return len(self.find(query))


class DatabaseManager:
    def __init__(self):
        self.client: Optional[MongoClient] = None
        self.db = None
        self.is_connected: bool = False
        self.mode: str = "IN_MEMORY"
        self._init_connection()

    def _init_connection(self):
        uri = settings.MONGODB_URI
        if uri and ("mongodb://" in uri or "mongodb+srv://" in uri):
            try:
                # 2-second timeout to check live MongoDB connectivity
                self.client = MongoClient(uri, serverSelectionTimeoutMS=2000)
                self.client.admin.command("ping")
                self.db = self.client[settings.MONGODB_DB_NAME]
                self.is_connected = True
                self.mode = "MONGODB"
                self._seed_mongodb_if_empty()
                return
            except (ConnectionFailure, ServerSelectionTimeoutError, Exception) as e:
                self.is_connected = False
                self.mode = "IN_MEMORY_FALLBACK"

        # Fallback in-memory collections
        self._init_in_memory()

    def _seed_mongodb_if_empty(self):
        try:
            if self.db.users.count_documents({}) == 0:
                self.db.users.insert_many(copy.deepcopy(INITIAL_USERS))
            if self.db.land_records.count_documents({}) == 0:
                self.db.land_records.insert_many(copy.deepcopy(INITIAL_LAND_RECORDS))
            if self.db.deeds.count_documents({}) == 0:
                self.db.deeds.insert_many(copy.deepcopy(INITIAL_DEEDS))
            if self.db.mutations.count_documents({}) == 0:
                self.db.mutations.insert_many(copy.deepcopy(INITIAL_MUTATIONS))
            if self.db.audit_logs.count_documents({}) == 0:
                self.db.audit_logs.insert_many(copy.deepcopy(INITIAL_AUDIT_LOGS))
        except Exception:
            pass

    def _init_in_memory(self):
        self.users = InMemoryCollection(INITIAL_USERS, "user_id")
        self.land_records = InMemoryCollection(INITIAL_LAND_RECORDS, "record_id")
        self.deeds = InMemoryCollection(INITIAL_DEEDS, "deed_number")
        self.mutations = InMemoryCollection(INITIAL_MUTATIONS, "application_id")
        self.audit_logs = InMemoryCollection(INITIAL_AUDIT_LOGS, "record_id")

    def get_collection(self, name: str):
        if self.is_connected and self.db is not None:
            return self.db[name]
        return getattr(self, name, None)

db_manager = DatabaseManager()
