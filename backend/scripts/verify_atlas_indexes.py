"""
TerraTrust — Read-Only Index Inspector for MongoDB Atlas
Safe for production: strictly reads index definitions via index_information()
and performs ZERO write, insert, update, or delete operations.
"""
import os
import sys
from pymongo import MongoClient
from dotenv import load_dotenv

# Ensure parent directory is in path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

# Load environment
load_dotenv()
load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))

MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
DB_NAME = os.getenv("MONGODB_DB_NAME", "terratrust")

REQUIRED_UNIQUE_INDEXES = {
    "land_records": [
        ("record_id", [("record_id", 1)]),
        (
            "compound_plot_unique",
            [
                ("survey_type", 1),
                ("district", 1),
                ("upazila", 1),
                ("mouza", 1),
                ("khatian_number", 1),
                ("dag_number", 1)
            ]
        )
    ],
    "audit_logs": [
        ("record_id", [("record_id", 1)])
    ],
    "users": [
        ("user_id", [("user_id", 1)])
    ]
}

def verify_indexes_readonly():
    print(f"[*] Read-Only Connecting to MongoDB: {MONGODB_URI[:35]}... (DB: {DB_NAME})")
    try:
        client = MongoClient(MONGODB_URI, serverSelectionTimeoutMS=5000)
        client.admin.command("ping")
        print("[+] Connection successful. Running READ-ONLY index audit...\n")
    except Exception as e:
        print(f"[-] MongoDB connection failed: {e}")
        return False

    db = client[DB_NAME]
    all_passed = True

    for col_name, required_list in REQUIRED_UNIQUE_INDEXES.items():
        print(f"=== Collection: {col_name} ===")
        try:
            indexes = db[col_name].index_information()
            print(f"  Existing Indexes: {list(indexes.keys())}")

            for label, expected_keys in required_list:
                found = False
                for idx_name, idx_info in indexes.items():
                    key_spec = idx_info.get("key")
                    is_unique = idx_info.get("unique", False)

                    if key_spec == expected_keys and is_unique:
                        found = True
                        print(f"  [PASS] Required unique index verified: {label} (name: '{idx_name}', unique: True)")
                        break

                if not found:
                    print(f"  [FAIL] Missing required unique index: {label} with keys {expected_keys}")
                    all_passed = False

        except Exception as col_err:
            print(f"  [-] Error reading indexes for {col_name}: {col_err}")
            all_passed = False
        print()

    if all_passed:
        print("[*] AUDIT RESULT: ALL required database-level unique indexes are actively enforced.")
    else:
        print("[!] AUDIT RESULT: One or more required unique indexes are missing or non-unique!")

    return all_passed

if __name__ == "__main__":
    success = verify_indexes_readonly()
    sys.exit(0 if success else 1)
