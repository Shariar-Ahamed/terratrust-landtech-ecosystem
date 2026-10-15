import pytest
from datetime import timedelta
from unittest.mock import patch
from pymongo.errors import DuplicateKeyError
from app.db.mongodb import db_manager
from app.core.security import create_access_token


@pytest.fixture(autouse=True)
def isolated_test_db():
    """Ensure tests run against an isolated in-memory collection and never touch live MongoDB Atlas."""
    original_connected = db_manager.is_connected
    original_mode = db_manager.mode
    db_manager.is_connected = False
    db_manager.mode = "IN_MEMORY_TEST"
    db_manager._init_in_memory()
    yield
    db_manager.is_connected = original_connected
    db_manager.mode = original_mode


def get_auth_header(role: str, user_id: str = "USR-TEST-001") -> dict:
    """Helper to generate authentic cryptographic Bearer JWT headers for tests."""
    token = create_access_token({"sub": user_id, "role": role, "name": f"Test {role}"})
    return {"Authorization": f"Bearer {token}"}


# ---------------------------------------------------------------------------
# 1. AUTHENTICATION AND RBAC TESTS
# ---------------------------------------------------------------------------

def test_create_record_rejects_missing_auth_header(client):
    """Test that POST /records strictly requires Authorization header."""
    payload = {
        "survey_type": "RS",
        "district": "ঢাকা",
        "upazila": "সাভার",
        "mouza": "ধামরাই",
        "jl_number": "55",
        "khatian_number": "771",
        "dag_number": "902",
        "land_type": "নাল",
        "land_area": 15.5,
        "owner_name": "মোঃ আনোয়ার হোসেন",
        "owner_nid": "SYNTH-NID-1981122334",
        "review_status": "USER_CONFIRMED"
    }

    # Request with NO auth headers
    res = client.post("/api/v1/records", json=payload)
    assert res.status_code == 401
    assert "প্রমাণীকরণ আবশ্যক" in res.json()["detail"]


def test_create_record_rejects_client_controlled_role_header_spoofing(client):
    """
    Vulnerability regression test:
    Verify that providing an X-User-Role header without a valid Bearer JWT is REJECTED with 401.
    The server must never treat a client-supplied role header as proof of identity or authorization.
    """
    payload = {
        "survey_type": "RS",
        "district": "ঢাকা",
        "upazila": "সাভার",
        "mouza": "ধামরাই",
        "jl_number": "55",
        "khatian_number": "771",
        "dag_number": "902",
        "land_type": "নাল",
        "land_area": 15.5,
        "owner_name": "মোঃ আনোয়ার হোসেন",
        "owner_nid": "SYNTH-NID-1981122334",
        "review_status": "USER_CONFIRMED"
    }

    # Attempting privilege escalation via client-controlled header
    res = client.post(
        "/api/v1/records",
        json=payload,
        headers={"X-User-Role": "SYSTEM_ADMIN"}
    )
    assert res.status_code == 401
    assert "প্রমাণীকরণ আবশ্যক" in res.json()["detail"]


def test_create_record_rejects_invalid_jwt_token(client):
    """Test that a forged, malformed, or tampered JWT is rejected with 401."""
    payload = {
        "survey_type": "RS",
        "district": "ঢাকা",
        "upazila": "সাভার",
        "mouza": "ধামরাই",
        "jl_number": "55",
        "khatian_number": "771",
        "dag_number": "902",
        "land_area": 15.5,
        "owner_name": "মোঃ আনোয়ার হোসেন",
        "owner_nid": "SYNTH-NID-1981122334",
        "review_status": "USER_CONFIRMED"
    }

    res = client.post(
        "/api/v1/records",
        json=payload,
        headers={"Authorization": "Bearer invalid.fake.token.signature"}
    )
    assert res.status_code == 401
    assert "অবৈধ বা মেয়াদোত্তীর্ণ" in res.json()["detail"]


def test_create_record_rejects_expired_jwt_token(client):
    """Test that an expired JWT token is rejected with 401."""
    expired_token = create_access_token(
        {"sub": "USR-TEST-001", "role": "LAND_OFFICER", "name": "Officer"},
        expires_delta=timedelta(minutes=-5)
    )
    payload = {
        "survey_type": "RS",
        "district": "ঢাকা",
        "upazila": "সাভার",
        "mouza": "ধামরাই",
        "jl_number": "55",
        "khatian_number": "771",
        "dag_number": "902",
        "land_area": 15.5,
        "owner_name": "মোঃ আনোয়ার হোসেন",
        "owner_nid": "SYNTH-NID-1981122334",
        "review_status": "USER_CONFIRMED"
    }

    res = client.post(
        "/api/v1/records",
        json=payload,
        headers={"Authorization": f"Bearer {expired_token}"}
    )
    assert res.status_code == 401
    assert "অবৈধ বা মেয়াদোত্তীর্ণ" in res.json()["detail"]


def test_create_record_forbidden_for_citizen(client):
    """Test that authenticated CITIZEN role is rejected with 403 Forbidden."""
    payload = {
        "survey_type": "RS",
        "district": "ঢাকা",
        "upazila": "সাভার",
        "mouza": "বিরুলিয়া",
        "jl_number": "42",
        "khatian_number": "9999",
        "dag_number": "8888",
        "land_type": "নাল",
        "land_area": 10.0,
        "owner_name": "সাধারণ নাগরিক",
        "owner_nid": "SYNTH-NID-1985010203",
        "review_status": "USER_CONFIRMED"
    }

    res = client.post("/api/v1/records", json=payload, headers=get_auth_header("CITIZEN"))
    assert res.status_code == 403
    assert "অননুমোদিত অ্যাক্সেস" in res.json()["detail"]


def test_create_record_forbidden_for_auditor(client):
    """Test that authenticated AUDITOR role (read-only compliance) is rejected with 403 Forbidden."""
    payload = {
        "survey_type": "CS",
        "district": "ঢাকা",
        "upazila": "সাভার",
        "mouza": "কাউন্দিয়া",
        "jl_number": "12",
        "khatian_number": "123",
        "dag_number": "456",
        "land_type": "নাল",
        "land_area": 12.0,
        "owner_name": "অডিট ইউজার",
        "owner_nid": "SYNTH-NID-1989112233",
        "review_status": "USER_CONFIRMED"
    }

    res = client.post("/api/v1/records", json=payload, headers=get_auth_header("AUDITOR"))
    assert res.status_code == 403
    assert "অননুমোদিত অ্যাক্সেস" in res.json()["detail"]


@pytest.mark.parametrize("role", ["TAHSILDAR", "SURVEYOR", "SUB_REGISTRAR", "AC_LAND", "LAND_OFFICER", "SYSTEM_ADMIN"])
def test_create_record_authorized_roles(client, role):
    """
    Test that all legitimate authorized domain roles can persist land records:
    - TAHSILDAR (Union Land Assistant Officer)
    - SURVEYOR (Field Kanungo)
    - SUB_REGISTRAR (Sub-Registry Officer)
    - AC_LAND (Assistant Commissioner Land)
    - LAND_OFFICER (General Officer)
    - SYSTEM_ADMIN (Administrator)
    """
    payload = {
        "survey_type": "RS",
        "district": "ঢাকা",
        "upazila": "সাভার",
        "mouza": f"মৌজা_{role}",
        "jl_number": "10",
        "khatian_number": f"KH-{role}",
        "dag_number": f"DAG-{role}",
        "land_type": "নাল",
        "land_area": 14.5,
        "owner_name": f"মালিক {role}",
        "owner_nid": "SYNTH-NID-1980010101",
        "review_status": "USER_CONFIRMED",
        "source_doc_hash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
    }

    res = client.post("/api/v1/records", json=payload, headers=get_auth_header(role))
    assert res.status_code == 201
    data = res.json()
    assert data["status"] == "SUCCESS"
    assert data["record"]["record_id"].startswith("REC-RS-")
    assert data["audit_entry"]["action"] == "RECORD_CONFIRMED"
    assert len(data["audit_entry"]["current_hash"]) == 64


# ---------------------------------------------------------------------------
# 2. DUPLICATE AND RECORD-ID SAFETY TESTS
# ---------------------------------------------------------------------------

def test_canonical_record_id_safety_non_admin(client):
    """
    Test that non-admin client cannot dictate or spoof arbitrary record IDs.
    The server safely generates an authoritative canonical record ID.
    """
    headers = get_auth_header("LAND_OFFICER")
    payload = {
        "record_id": "REC-CLIENT-INJECTED-ID-001",
        "survey_type": "RS",
        "district": "ঢাকা",
        "upazila": "সাভার",
        "mouza": "বিরুলিয়া",
        "jl_number": "42",
        "khatian_number": "5120",
        "dag_number": "5020",
        "land_type": "নাল",
        "land_area": 10.0,
        "owner_name": "ইউজার",
        "owner_nid": "SYNTH-NID-1980010101",
        "review_status": "USER_CONFIRMED"
    }

    res = client.post("/api/v1/records", json=payload, headers=headers)
    assert res.status_code == 201
    data = res.json()
    # The client-supplied record_id was ignored; server generated authoritative canonical ID
    assert data["record"]["record_id"] != "REC-CLIENT-INJECTED-ID-001"
    assert data["record"]["record_id"].startswith("REC-RS-")


def test_custom_record_id_admin_validation(client):
    """Test that SYSTEM_ADMIN can specify valid canonical IDs, but invalid formats or duplicates are rejected."""
    headers = get_auth_header("SYSTEM_ADMIN")

    # Invalid ID format (violates REC-[A-Z0-9_-]{4,40})
    res_bad = client.post("/api/v1/records", json={
        "record_id": "INVALID@ID!FORMAT",
        "survey_type": "BS", "district": "ঢাকা", "upazila": "সাভার", "mouza": "চন্দ্রা",
        "jl_number": "1", "khatian_number": "100", "dag_number": "200",
        "land_area": 5.0, "owner_name": "অ্যাডমিন", "owner_nid": "NID-1",
        "review_status": "USER_CONFIRMED"
    }, headers=headers)
    assert res_bad.status_code == 422

    # Valid custom ID succeeds
    valid_id = "REC-BS-MIGRATION-2026-0001"
    res_ok = client.post("/api/v1/records", json={
        "record_id": valid_id,
        "survey_type": "BS", "district": "ঢাকা", "upazila": "সাভার", "mouza": "চন্দ্রা",
        "jl_number": "1", "khatian_number": "100", "dag_number": "200",
        "land_area": 5.0, "owner_name": "অ্যাডমিন", "owner_nid": "NID-1",
        "review_status": "USER_CONFIRMED"
    }, headers=headers)
    assert res_ok.status_code == 201
    assert res_ok.json()["record"]["record_id"] == valid_id

    # Duplicate custom ID fails with 409
    res_dup = client.post("/api/v1/records", json={
        "record_id": valid_id,
        "survey_type": "BS", "district": "ঢাকা", "upazila": "সাভার", "mouza": "চন্দ্রা-ভিন্ন",
        "jl_number": "1", "khatian_number": "101", "dag_number": "201",
        "land_area": 5.0, "owner_name": "অ্যাডমিন", "owner_nid": "NID-1",
        "review_status": "USER_CONFIRMED"
    }, headers=headers)
    assert res_dup.status_code == 409


def test_create_record_duplicate_prevention(client):
    """Test duplicate record submission returns 409 Conflict."""
    headers = get_auth_header("TAHSILDAR")
    payload = {
        "survey_type": "RS",
        "district": "ঢাকা",
        "upazila": "সাভার",
        "mouza": "ডুপ্লিকেট_মৌজা",
        "jl_number": "42",
        "khatian_number": "8888",
        "dag_number": "7777",
        "land_type": "নাল",
        "land_area": 18.0,
        "owner_name": "প্রথম আবেদনকারী",
        "owner_nid": "SYNTH-NID-1980010101",
        "review_status": "USER_CONFIRMED"
    }

    # First insert succeeds
    res1 = client.post("/api/v1/records", json=payload, headers=headers)
    assert res1.status_code == 201

    # Second identical insert fails with 409
    res2 = client.post("/api/v1/records", json=payload, headers=headers)
    assert res2.status_code == 409
    assert "ইতোমধ্যে রেজিস্ট্রিতে বিদ্যমান" in res2.json()["detail"]


def test_create_record_database_duplicate_key_error(client):
    """
    Test that even if a race condition bypassed application-level check,
    the database-level unique constraint collision (DuplicateKeyError) returns 409 Conflict.
    """
    headers = get_auth_header("TAHSILDAR")
    payload = {
        "survey_type": "RS",
        "district": "ঢাকা",
        "upazila": "সাভার",
        "mouza": "রেস_কন্ডিশন_মৌজা",
        "jl_number": "42",
        "khatian_number": "7771",
        "dag_number": "7772",
        "land_type": "নাল",
        "land_area": 12.0,
        "owner_name": "আবেদনকারী",
        "owner_nid": "SYNTH-NID-1980010101",
        "review_status": "USER_CONFIRMED"
    }

    records_col = db_manager.get_collection("land_records")
    with patch.object(records_col, "insert_one", side_effect=DuplicateKeyError("E11000 duplicate key error")):
        res = client.post("/api/v1/records", json=payload, headers=headers)
        assert res.status_code == 409
        assert "ইতোমধ্যে রেজিস্ট্রিতে বিদ্যমান" in res.json()["detail"]


# ---------------------------------------------------------------------------
# 3. AUDIT INTEGRITY AND FAILURE RECOVERY TESTS
# ---------------------------------------------------------------------------

def test_audit_ledger_chain_integrity(client):
    """Test that newly written audit blocks preserve cryptographic chain continuity."""
    headers = get_auth_header("LAND_OFFICER")

    # Insert 2 new records sequentially
    payload1 = {
        "survey_type": "RS", "district": "ঢাকা", "upazila": "সাভার", "mouza": "মৌজা_ক",
        "jl_number": "1", "khatian_number": "1001", "dag_number": "2001",
        "land_area": 10.0, "owner_name": "মালিক ১", "owner_nid": "NID-1",
        "review_status": "USER_CONFIRMED"
    }
    res1 = client.post("/api/v1/records", json=payload1, headers=headers)
    assert res1.status_code == 201

    payload2 = {
        "survey_type": "BS", "district": "ঢাকা", "upazila": "সাভার", "mouza": "মৌজা_খ",
        "jl_number": "2", "khatian_number": "1002", "dag_number": "2002",
        "land_area": 20.0, "owner_name": "মালিক ২", "owner_nid": "NID-2",
        "review_status": "USER_CONFIRMED"
    }
    res2 = client.post("/api/v1/records", json=payload2, headers=headers)
    assert res2.status_code == 201

    # Verify entire cryptographic chain via existing ledger verification endpoint
    verify_res = client.get("/api/v1/ledger/verify")
    assert verify_res.status_code == 200
    chain_data = verify_res.json()
    assert chain_data["is_valid"] is True
    assert chain_data["broken_block_id"] is None
    assert chain_data["total_blocks"] >= 6


def test_audit_failure_triggers_record_rollback(client):
    """Test that if audit ledger insertion fails, the created land record is safely rolled back."""
    headers = get_auth_header("LAND_OFFICER")
    payload = {
        "survey_type": "RS", "district": "ঢাকা", "upazila": "সাভার", "mouza": "রোলব্যাক_মৌজা",
        "jl_number": "99", "khatian_number": "9999", "dag_number": "9999",
        "land_area": 12.5, "owner_name": "রোলব্যাক টেস্ট", "owner_nid": "NID-999",
        "review_status": "USER_CONFIRMED"
    }

    audit_col = db_manager.get_collection("audit_logs")
    with patch.object(audit_col, "insert_one", side_effect=RuntimeError("Simulated Audit Ledger Disk Failure")):
        res = client.post("/api/v1/records", json=payload, headers=headers)
        assert res.status_code == 500
        assert "রোলব্যাক করা হয়েছে" in res.json()["detail"]

    # Verify that the record does NOT exist in land_records after rollback
    records_col = db_manager.get_collection("land_records")
    assert records_col.find_one({"mouza": "রোলব্যাক_মৌজা", "khatian_number": "9999"}) is None


def test_audit_failure_double_fault_handling(client):
    """
    Test double fault scenario: Audit insert fails AND record delete fails.
    The system must quarantine the record with UNVERIFIED_PENDING_PURGE and return 500 (never 201).
    """
    headers = get_auth_header("LAND_OFFICER")
    payload = {
        "survey_type": "RS", "district": "ঢাকা", "upazila": "সাভার", "mouza": "ডাবল_ফল্ট_মৌজা",
        "jl_number": "99", "khatian_number": "9988", "dag_number": "9977",
        "land_area": 12.5, "owner_name": "ডাবল ফল্ট", "owner_nid": "NID-888",
        "review_status": "USER_CONFIRMED"
    }

    audit_col = db_manager.get_collection("audit_logs")
    records_col = db_manager.get_collection("land_records")

    with patch.object(audit_col, "insert_one", side_effect=RuntimeError("Simulated Audit Failure")):
        with patch.object(records_col, "delete_one", side_effect=RuntimeError("Simulated Delete Failure")):
            res = client.post("/api/v1/records", json=payload, headers=headers)
            assert res.status_code == 500

    # Ensure status was quarantined
    quarantined = records_col.find_one({"mouza": "ডাবল_ফল্ট_মৌজা"})
    if quarantined:
        assert quarantined.get("status") == "UNVERIFIED_PENDING_PURGE"


def test_audit_log_zero_pii_no_raw_nid(client):
    """Verify that audit log entry details and text NEVER expose raw NID values."""
    headers = get_auth_header("LAND_OFFICER")
    secret_nid = "SYNTH-NID-VERY-SECRET-12345"
    payload = {
        "survey_type": "RS", "district": "ঢাকা", "upazila": "সাভার", "mouza": "প্রাইভেসি_মৌজা",
        "jl_number": "42", "khatian_number": "3344", "dag_number": "5566",
        "land_area": 25.0, "owner_name": "গোপনীয় মালিক", "owner_nid": secret_nid,
        "review_status": "USER_CONFIRMED"
    }

    res = client.post("/api/v1/records", json=payload, headers=headers)
    assert res.status_code == 201
    audit_entry = res.json()["audit_entry"]

    # Assert raw NID does NOT appear in audit details text
    assert secret_nid not in audit_entry["details"]
    assert secret_nid not in audit_entry.get("record_id", "")
    assert secret_nid not in audit_entry.get("action", "")


# ---------------------------------------------------------------------------
# 4. REVIEW WORKFLOW VALIDATION TESTS
# ---------------------------------------------------------------------------

def test_create_record_rejects_unreviewed_status(client):
    """Test saving a record without prior user review confirmation returns 400 Bad Request."""
    headers = get_auth_header("LAND_OFFICER")
    payload = {
        "survey_type": "RS",
        "district": "ঢাকা",
        "upazila": "সাভার",
        "mouza": "বিরুলিয়া",
        "jl_number": "42",
        "khatian_number": "4001",
        "dag_number": "4002",
        "land_type": "নাল",
        "land_area": 10.0,
        "owner_name": "পরীক্ষক",
        "owner_nid": "SYNTH-NID-1980010101",
        "review_status": "NEEDS_REVIEW"
    }

    res = client.post("/api/v1/records", json=payload, headers=headers)
    assert res.status_code == 400
    assert "মানবীয় পর্যালোচনা" in res.json()["detail"]


def test_create_record_validation_errors(client):
    """Test validation errors on invalid survey_type, zero area, and blank fields."""
    headers = get_auth_header("LAND_OFFICER")

    # Invalid survey type
    res1 = client.post("/api/v1/records", json={
        "survey_type": "UNKNOWN_SURVEY",
        "district": "ঢাকা", "upazila": "সাভার", "mouza": "বিরুলিয়া",
        "jl_number": "42", "khatian_number": "512", "dag_number": "502",
        "land_area": 10.0, "owner_name": "টেস্ট", "owner_nid": "123",
        "review_status": "USER_CONFIRMED"
    }, headers=headers)
    assert res1.status_code == 422

    # Zero land area
    res2 = client.post("/api/v1/records", json={
        "survey_type": "RS",
        "district": "ঢাকা", "upazila": "সাভার", "mouza": "বিরুলিয়া",
        "jl_number": "42", "khatian_number": "512", "dag_number": "502",
        "land_area": 0.0, "owner_name": "টেস্ট", "owner_nid": "123",
        "review_status": "USER_CONFIRMED"
    }, headers=headers)
    assert res2.status_code == 422

    # Empty whitespace khatian number
    res3 = client.post("/api/v1/records", json={
        "survey_type": "RS",
        "district": "ঢাকা", "upazila": "সাভার", "mouza": "বিরুলিয়া",
        "jl_number": "42", "khatian_number": "   ", "dag_number": "502",
        "land_area": 5.0, "owner_name": "টেস্ট", "owner_nid": "123",
        "review_status": "USER_CONFIRMED"
    }, headers=headers)
    assert res3.status_code == 422


# ---------------------------------------------------------------------------
# 5. PRE-DEPLOYMENT PRODUCTION SECURITY REGRESSION TESTS
# ---------------------------------------------------------------------------

def test_demo_switch_strictly_blocked_in_production(client):
    """
    Security Regression Test:
    In production mode (ENVIRONMENT='production' or ALLOW_DEMO_AUTH=False),
    unauthenticated callers CANNOT issue valid privileged tokens via demo-switch.
    """
    from app.core.config import settings
    orig_env = settings.ENVIRONMENT
    orig_demo = settings.ALLOW_DEMO_AUTH
    try:
        settings.ENVIRONMENT = "production"
        settings.ALLOW_DEMO_AUTH = False

        # Attempt to issue privileged admin token
        res_admin = client.post("/api/v1/auth/demo-switch/ADMIN")
        assert res_admin.status_code == 403
        assert "প্রোডাকশন মোডে সম্পূর্ণ নিষ্ক্রিয়" in res_admin.json()["detail"]

        # Attempt to issue tahsildar officer token
        res_officer = client.post("/api/v1/auth/demo-switch/TAHSILDAR")
        assert res_officer.status_code == 403

        # Attempt to issue ac_land officer token
        res_acland = client.post("/api/v1/auth/demo-switch/AC_LAND")
        assert res_acland.status_code == 403
    finally:
        settings.ENVIRONMENT = orig_env
        settings.ALLOW_DEMO_AUTH = orig_demo


def test_demo_switch_allowed_in_development(client):
    """Test that demo role switching remains functional in development/hackathon showcase mode."""
    from app.core.config import settings
    orig_env = settings.ENVIRONMENT
    orig_demo = settings.ALLOW_DEMO_AUTH
    try:
        settings.ENVIRONMENT = "development"
        settings.ALLOW_DEMO_AUTH = True

        res = client.post("/api/v1/auth/demo-switch/TAHSILDAR")
        assert res.status_code == 200
        data = res.json()
        assert "access_token" in data
        assert data["role"] == "LAND_OFFICER"
    finally:
        settings.ENVIRONMENT = orig_env
        settings.ALLOW_DEMO_AUTH = orig_demo


def test_production_login_strictly_requires_correct_password(client):
    """
    Security Test:
    In production mode, the 'password123' bypass is disallowed for users with custom passwords.
    """
    from app.core.config import settings
    orig_env = settings.ENVIRONMENT
    try:
        settings.ENVIRONMENT = "production"

        users_col = db_manager.get_collection("users")
        # Insert a user with a secure custom password
        users_col.insert_one({
            "user_id": "USR-SECURE-999",
            "username": "secure_admin",
            "email": "secure_admin@terratrust.gov.bd",
            "password": "RealSecretGovPassword2026!",
            "role": "SYSTEM_ADMIN",
            "name": "Secure Admin"
        })

        # Attempt login with the demo fallback password 'password123'
        res = client.post("/api/v1/auth/login", json={
            "username_or_email": "secure_admin",
            "password": "password123"
        })
        assert res.status_code == 401

        # Attempt login with real password
        res_ok = client.post("/api/v1/auth/login", json={
            "username_or_email": "secure_admin",
            "password": "RealSecretGovPassword2026!"
        })
        assert res_ok.status_code == 200
        assert "access_token" in res_ok.json()
    finally:
        settings.ENVIRONMENT = orig_env


def test_quarantined_record_not_exposed_via_registry_api(client):
    """
    Data-Integrity Test:
    Records quarantined under UNVERIFIED_PENDING_PURGE cannot be retrieved via GET endpoints.
    """
    records_col = db_manager.get_collection("land_records")
    quarantined_id = "REC-QUARANTINE-001"
    records_col.insert_one({
        "record_id": quarantined_id,
        "survey_type": "RS",
        "district": "ঢাকা",
        "upazila": "সাভার",
        "mouza": "কোয়ারেন্টাইন_মৌজা",
        "jl_number": "1",
        "khatian_number": "99999",
        "dag_number": "88888",
        "land_type": "নাল",
        "land_area": 10.0,
        "owner_name": "অপ্রমাণিত রেকর্ড",
        "owner_nid": "SYNTH-NID-0000",
        "status": "UNVERIFIED_PENDING_PURGE"
    })

    # Detail view must return 404
    detail_res = client.get(f"/api/v1/records/{quarantined_id}")
    assert detail_res.status_code == 404

    # List view must exclude it
    list_res = client.get("/api/v1/records?survey_type=RS")
    assert list_res.status_code == 200
    ids = [r["record_id"] for r in list_res.json()]
    assert quarantined_id not in ids

