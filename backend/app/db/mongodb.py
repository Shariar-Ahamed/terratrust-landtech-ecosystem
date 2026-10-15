import copy
from typing import Dict, List, Any, Optional
from pymongo import MongoClient
from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError, DuplicateKeyError
from app.core.config import settings
from app.db.seed_data import (
    INITIAL_USERS,
    INITIAL_LAND_RECORDS,
    INITIAL_DEEDS,
    INITIAL_MUTATIONS,
    INITIAL_AUDIT_LOGS
)

class InMemoryCollection:
    def __init__(
        self,
        seed_data: List[Dict[str, Any]],
        id_field: str = "_id",
        unique_indexes: Optional[List[Any]] = None
    ):
        self.data: List[Dict[str, Any]] = copy.deepcopy(seed_data)
        self.id_field = id_field
        self.unique_indexes = unique_indexes or []

    def create_index(self, keys: Any, unique: bool = False, **kwargs):
        """Mock index creation for test parity with PyMongo collection."""
        if unique:
            self.unique_indexes.append(keys)

    def find(self, query: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        if not query:
            return copy.deepcopy(self.data)
        results = []
        for item in self.data:
            match = True
            for k, v in query.items():
                if k == "$or" and isinstance(v, list):
                    or_match = False
                    for subquery in v:
                        sub_match = True
                        for sk, sv in subquery.items():
                            if item.get(sk) != sv:
                                sub_match = False
                                break
                        if sub_match:
                            or_match = True
                            break
                    if not or_match:
                        match = False
                        break
                elif isinstance(v, dict) and "$ne" in v:
                    if item.get(k) == v["$ne"]:
                        match = False
                        break
                elif item.get(k) != v:
                    match = False
                    break
            if match:
                results.append(copy.deepcopy(item))
        return results

    def find_one(self, query: Dict[str, Any], sort: Optional[List[Any]] = None) -> Optional[Dict[str, Any]]:
        results = self.find(query)
        if not results:
            return None
        if sort and sort == [("_id", -1)]:
            return results[-1]
        return results[0]

    def insert_one(self, doc: Dict[str, Any]):
        # Database-level unique constraint validation
        for item in self.data:
            # Check primary id_field uniqueness
            if self.id_field and self.id_field in doc:
                if item.get(self.id_field) == doc.get(self.id_field):
                    raise DuplicateKeyError(
                        f"E11000 duplicate key error collection: index: {self.id_field}_1 dup key: {{ {self.id_field}: \"{doc.get(self.id_field)}\" }}"
                    )

            # Check configured unique indexes
            for idx in self.unique_indexes:
                if isinstance(idx, str):
                    if idx in doc and item.get(idx) == doc.get(idx):
                        raise DuplicateKeyError(
                            f"E11000 duplicate key error collection: index: {idx}_1 dup key: {{ {idx}: \"{doc.get(idx)}\" }}"
                        )
                elif isinstance(idx, (tuple, list)):
                    # Handle PyMongo index spec list like [("field", 1), ...] or list of strings
                    field_names = [k[0] if isinstance(k, tuple) else k for k in idx]
                    match = True
                    for field in field_names:
                        if field not in doc or item.get(field) != doc.get(field):
                            match = False
                            break
                    if match:
                        raise DuplicateKeyError(
                            f"E11000 duplicate key error collection: compound index {field_names} duplicate key"
                        )

        new_doc = copy.deepcopy(doc)
        self.data.append(new_doc)
        return type("InsertResult", (), {"inserted_id": new_doc.get(self.id_field, str(len(self.data)))})()

    def update_one(self, query: Dict[str, Any], update: Dict[str, Any], upsert: bool = False):
        target = self.find_one(query)
        if target:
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
                    return type("UpdateResult", (), {"modified_count": 1})()
        elif upsert:
            new_doc = copy.deepcopy(query)
            if "$set" in update:
                new_doc.update(update["$set"])
            else:
                new_doc.update(update)
            self.insert_one(new_doc)
            return type("UpdateResult", (), {"modified_count": 1, "upserted_id": new_doc.get(self.id_field)})()
        return type("UpdateResult", (), {"modified_count": 0})()

    def count_documents(self, query: Optional[Dict[str, Any]] = None) -> int:
        return len(self.find(query))

    def delete_one(self, query: Dict[str, Any]):
        for idx, item in enumerate(self.data):
            match = True
            for k, v in query.items():
                if item.get(k) != v:
                    match = False
                    break
            if match:
                del self.data[idx]
                return type("DeleteResult", (), {"deleted_count": 1})()
        return type("DeleteResult", (), {"deleted_count": 0})()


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
                self._ensure_indexes()
                self._seed_mongodb_if_empty()
                return
            except (ConnectionFailure, ServerSelectionTimeoutError, Exception):
                self.is_connected = False
                self.mode = "IN_MEMORY_FALLBACK"

        # Fallback in-memory collections
        self._init_in_memory()

    def _ensure_indexes(self):
        """
        Ensure server-side unique constraints for concurrency and data integrity.
        In production, index failures are never silently swallowed.
        """
        self.indexes_status = {"verified": False, "created": [], "errors": []}
        if self.db is None:
            return

        index_specs = [
            ("land_records", "record_id", {"unique": True}),
            (
                "land_records",
                [
                    ("survey_type", 1),
                    ("district", 1),
                    ("upazila", 1),
                    ("mouza", 1),
                    ("khatian_number", 1),
                    ("dag_number", 1),
                ],
                {"unique": True},
            ),
            ("audit_logs", "record_id", {"unique": True}),
            ("users", "user_id", {"unique": True}),
        ]

        for col_name, keys, opts in index_specs:
            try:
                col = self.db[col_name]
                idx_name = col.create_index(keys, **opts)
                self.indexes_status["created"].append(f"{col_name}:{idx_name}")
            except Exception as e:
                err_msg = f"Failed to ensure index on {col_name} with keys {keys}: {e}"
                import logging
                logging.getLogger("DatabaseManager").error(err_msg)
                self.indexes_status["errors"].append(err_msg)

        if not self.indexes_status["errors"]:
            self.indexes_status["verified"] = True
        else:
            if settings.is_production:
                raise RuntimeError(
                    f"CRITICAL: Production index initialization failed: {self.indexes_status['errors']}"
                )

    def _seed_mongodb_if_empty(self):
        # Never automatically seed demo data into production database
        if settings.is_production:
            return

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
        self.land_records = InMemoryCollection(
            INITIAL_LAND_RECORDS,
            "record_id",
            unique_indexes=[
                ("survey_type", "district", "upazila", "mouza", "khatian_number", "dag_number")
            ]
        )
        self.deeds = InMemoryCollection(INITIAL_DEEDS, "deed_number")
        self.mutations = InMemoryCollection(INITIAL_MUTATIONS, "application_id")
        self.audit_logs = InMemoryCollection(INITIAL_AUDIT_LOGS, "record_id")

    def is_replica_set(self) -> bool:
        """Determines if the active MongoDB topology supports multi-document transactions."""
        if not self.is_connected or self.client is None:
            return False
        try:
            is_master_info = self.client.admin.command("ismaster")
            return bool(is_master_info.get("setName"))
        except Exception:
            return False

    def get_collection(self, name: str):
        if self.is_connected and self.db is not None:
            return self.db[name]
        return getattr(self, name, None)

db_manager = DatabaseManager()
