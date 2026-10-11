import os
import json
import time
from typing import Dict, Any, List, Optional
from app.core.crypto_engine import CryptoEngine, ledger_instance

class MutationService:
    """
    Smart e-Mutation & Registry Integration Engine (P4).
    Automates the workflow from Sub-Registry deed completion to AC Land approval,
    performing share deductions, automated cross-checks, and immutable ledger logging.
    """

    DB_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "data", "seed_records.json")

    @classmethod
    def _load_data(cls) -> Dict[str, Any]:
        with open(cls.DB_PATH, "r", encoding="utf-8") as f:
            return json.load(f)

    @classmethod
    def _save_data(cls, data: Dict[str, Any]):
        with open(cls.DB_PATH, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)

    @classmethod
    def get_all_khatians(cls) -> List[Dict[str, Any]]:
        data = cls._load_data()
        return data.get("khatians", [])

    @classmethod
    def get_all_deeds(cls) -> List[Dict[str, Any]]:
        data = cls._load_data()
        return data.get("deeds", [])

    @classmethod
    def get_all_mutation_cases(cls) -> List[Dict[str, Any]]:
        data = cls._load_data()
        return data.get("mutation_cases", [])

    @classmethod
    def get_case_by_id_or_tracking(cls, identifier: str) -> Optional[Dict[str, Any]]:
        cases = cls.get_all_mutation_cases()
        for case in cases:
            if case["case_id"] == identifier or case["tracking_number"] == identifier:
                return case
        return None

    @classmethod
    def register_deed_and_trigger_mutation(cls, payload: Dict[str, Any]) -> Dict[str, Any]:
        """
        Sub-Registry Action:
        Registers a new deed, performs automated title verification against the active Khatian,
        hashes the deed into the immutable ledger, and auto-spawns an e-Mutation case for AC Land.
        """
        data = cls._load_data()
        seller = payload.get("seller", {})
        khatian_ref = seller.get("khatian_reference")
        transferred_share = float(seller.get("transferred_share", 0.0))
        transferred_area = float(seller.get("transferred_area_decimal", 0.0))

        # 1. Automated Title & Balance Check
        matched_khatian = None
        for kh in data["khatians"]:
            if kh["khatian_id"] == khatian_ref and kh["status"] == "ACTIVE":
                matched_khatian = kh
                break

        if not matched_khatian:
            return {
                "success": False,
                "error": f"স্বত্ব যাচাই ব্যর্থ: সক্রিয় খতিয়ান '{khatian_ref}' ডাটাবেসে পাওয়া যায়নি।"
            }

        unencumbered = float(matched_khatian.get("unencumbered_area_decimal", matched_khatian["total_area_decimal"]))
        if transferred_area > unencumbered:
            return {
                "success": False,
                "error": f"হিস্যা ঘাটতি: বিক্রেতার অবশিষ্ট জমি {unencumbered} শতক, কিন্তু হস্তান্তরিত পরিমাণ {transferred_area} শতক।"
            }

        # 2. Generate Deed Number & Cryptographic Hash
        counter = len(data["deeds"]) + 8842
        deed_number = f"DEED-2026-SR-{counter}"
        deed_content = {
            "deed_number": deed_number,
            "registration_date": time.strftime("%Y-%m-%d"),
            "seller": seller,
            "buyer": payload.get("buyer", {}),
            "plot_details": payload.get("plot_details", {})
        }
        deed_hash = CryptoEngine.compute_hash(deed_content)
        deed_content["deed_hash"] = deed_hash
        deed_content["status"] = "REGISTERED"

        # 3. Auto-spawn e-Mutation Case for AC Land
        case_counter = len(data["mutation_cases"]) + 7713
        case_id = f"MUT-2026-DH-{case_counter}"
        tracking_number = f"TT-MUT-2026-{case_counter}"

        deed_content["mutation_case_id"] = case_id
        data["deeds"].append(deed_content)

        mutation_case = {
            "case_id": case_id,
            "tracking_number": tracking_number,
            "deed_number": deed_number,
            "sub_registry_office": payload.get("sub_registry_office", "সাভার সাব-রেজিস্ট্রি অফিস"),
            "ac_land_office": payload.get("ac_land_office", "সাভার উপজেলা ভূমি অফিস"),
            "applicant_name": payload.get("buyer", {}).get("name", "অজ্ঞাত ক্রেতা"),
            "seller_name": seller.get("name", "অজ্ঞাত বিক্রেতা"),
            "mouza": payload.get("plot_details", {}).get("mouza", "বিরুলিয়া"),
            "dag_number": str(payload.get("plot_details", {}).get("dag_number", "৫০২")),
            "proposed_area_decimal": transferred_area,
            "source_khatian": khatian_ref,
            "created_at": time.strftime("%Y-%m-%dT%H:%M:%SZ"),
            "updated_at": time.strftime("%Y-%m-%dT%H:%M:%SZ"),
            "current_stage": "SUBMITTED",
            "timeline": [
                {
                    "stage": "SUBMITTED",
                    "title": "সাব-রেজিস্ট্রি হতে স্বয়ংক্রিয় আবেদন দাখিল",
                    "timestamp": time.strftime("%Y-%m-%d %I:%M %p"),
                    "completed": true,
                    "officer": "সাব-রেজিস্ট্রার",
                    "comments": f"দলিল {deed_number} নিবন্ধিত। ক্রিপ্টোগ্রাফিক হ্যাশ যাচাইকৃত। স্বয়ংক্রিয় ই-নামজারি আবেদন প্রেরিত।"
                },
                {
                    "stage": "TAHSILDAR_REVIEW",
                    "title": "ইউনিয়ন ভূমি সহকারী কর্মকর্তা (তহশিলদার) প্রতিবেদন",
                    "timestamp": None,
                    "completed": False,
                    "officer": "তহশিলদার",
                    "comments": "সরেজমিন সীমানা ও দখল অনুসন্ধান অপেক্ষমাণ।"
                },
                {
                    "stage": "HEARING_NOTICE",
                    "title": "সহকারী কমিশনার (ভূমি) শুনানি ও আদেশ",
                    "timestamp": None,
                    "completed": False,
                    "officer": "সহকারী কমিশনার (ভূমি)",
                    "comments": "শুনানির নোটিশ তৈরি অপেক্ষমাণ।"
                },
                {
                    "stage": "APPROVED_MUTATED",
                    "title": "নামজারি খতিয়ান জারি ও DCR ফি আদায়",
                    "timestamp": None,
                    "completed": False,
                    "officer": "সহকারী কমিশনার (ভূমি)",
                    "comments": "নামজারি খতিয়ান জারি অপেক্ষমাণ।"
                }
            ]
        }
        data["mutation_cases"].append(mutation_case)

        # 4. Log to Immutable Block Ledger
        ledger_instance.add_block(
            action="DEED_REGISTERED_MUTATION_SPAWNED",
            data={
                "deed_number": deed_number,
                "deed_hash": deed_hash,
                "mutation_case_id": case_id,
                "tracking_number": tracking_number,
                "area_transferred": transferred_area
            }
        )

        cls._save_data(data)

        return {
            "success": True,
            "message": "দলিল সফলভাবে নিবন্ধিত এবং এসি ল্যান্ড অফিসে স্বয়ংক্রিয় ই-নামজারি ফাইল তৈরি হয়েছে।",
            "deed": deed_content,
            "mutation_case": mutation_case
        }

    @classmethod
    def advance_mutation_stage(cls, case_id: str, officer_comments: str = "") -> Dict[str, Any]:
        """
        Advances an e-Mutation case through the 4 pipeline stages.
        Upon final approval, generates a new mutated Khatian and deducts seller's share.
        """
        data = cls._load_data()
        target_case = None
        for c in data["mutation_cases"]:
            if c["case_id"] == case_id:
                target_case = c
                break

        if not target_case:
            return {"success": False, "error": f"কেস আইডি '{case_id}' পাওয়া যায়নি।"}

        stage_order = ["SUBMITTED", "TAHSILDAR_REVIEW", "HEARING_NOTICE", "APPROVED_MUTATED"]
        current_idx = stage_order.index(target_case["current_stage"])

        if current_idx >= len(stage_order) - 1:
            return {"success": False, "error": "এই নামজারি আবেদনটি ইতিমধ্যে চূড়ান্তভাবে সম্পন্ন হয়েছে।"}

        next_stage = stage_order[current_idx + 1]
        target_case["current_stage"] = next_stage
        target_case["updated_at"] = time.strftime("%Y-%m-%dT%H:%M:%SZ")

        # Update timeline step
        for item in target_case["timeline"]:
            if item["stage"] == next_stage:
                item["completed"] = True
                item["timestamp"] = time.strftime("%Y-%m-%d %I:%M %p")
                if officer_comments:
                    item["comments"] = officer_comments
                break

        # If FINAL APPROVAL, generate new Khatian & deduct old Khatian
        new_khatian = None
        if next_stage == "APPROVED_MUTATED":
            area = float(target_case["proposed_area_decimal"])
            source_kh_id = target_case["source_khatian"]

            # Deduct source khatian unencumbered balance
            for kh in data["khatians"]:
                if kh["khatian_id"] == source_kh_id:
                    curr_un = float(kh.get("unencumbered_area_decimal", kh["total_area_decimal"]))
                    kh["unencumbered_area_decimal"] = max(0.0, round(curr_un - area, 3))
                    break

            # Create new digital mutated khatian
            kh_counter = len(data["khatians"]) + 101
            new_kh_id = f"KH-MUT-2026-{kh_counter}"
            new_khatian = {
                "khatian_id": new_kh_id,
                "survey_type": "MUTATED_DCR",
                "district": "ঢাকা",
                "upazila": "সাভার",
                "mouza": target_case["mouza"],
                "jl_number": "42",
                "khatian_number": f"MUT-{kh_counter}",
                "dag_number": target_case["dag_number"],
                "land_category": "ভিটি",
                "total_area_decimal": area,
                "unencumbered_area_decimal": area,
                "owners": [
                    {
                        "name": target_case["applicant_name"],
                        "father_name": "মোঃ জহিরুল হক",
                        "synthetic_nid": "SYNTH-NID-1992050505",
                        "share_portion": 1.0000,
                        "owned_area_decimal": area
                    }
                ],
                "previous_khatian_ref": source_kh_id,
                "status": "ACTIVE",
                "mutation_case_ref": target_case["case_id"]
            }
            new_khatian["cryptographic_hash"] = CryptoEngine.compute_hash(new_khatian)
            data["khatians"].append(new_khatian)
            target_case["generated_khatian_id"] = new_kh_id

            # Add to Immutable Ledger
            ledger_instance.add_block(
                action="MUTATION_APPROVED_KHATIAN_ISSUED",
                data={
                    "case_id": target_case["case_id"],
                    "new_khatian_id": new_kh_id,
                    "buyer": target_case["applicant_name"],
                    "area_decimal": area,
                    "khatian_hash": new_khatian["cryptographic_hash"]
                }
            )

        cls._save_data(data)
        return {
            "success": True,
            "message": f"আবেদনের ধাপ সফলভাবে '{next_stage}'-এ উত্তীর্ণ হয়েছে।",
            "case": target_case,
            "new_khatian": new_khatian
        }
