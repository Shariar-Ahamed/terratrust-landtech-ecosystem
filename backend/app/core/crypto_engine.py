import hashlib
import json
import time
from typing import Dict, Any, List, Tuple

class CryptoEngine:
    """
    Cryptographic Hash & Tamper-Detection Engine for LandTech Records (P2).
    Uses canonical JSON sorting and SHA-256 digests to ensure deterministic hashes.
    """

    @staticmethod
    def canonical_json(data: Dict[str, Any]) -> str:
        """Converts dict into a deterministically ordered JSON string without whitespace variance."""
        return json.dumps(data, sort_keys=True, separators=(',', ':'), ensure_ascii=False)

    @staticmethod
    def compute_hash(data: Dict[str, Any]) -> str:
        """Computes SHA-256 hash digest of a canonical JSON payload."""
        canonical_str = CryptoEngine.canonical_json(data)
        return hashlib.sha256(canonical_str.encode('utf-8')).hexdigest()

    @staticmethod
    def verify_payload_integrity(original_hash: str, current_payload: Dict[str, Any]) -> Tuple[bool, str, List[str]]:
        """
        Verifies if current_payload matches the original_hash.
        Returns:
            (is_valid: bool, computed_hash: str, tampered_fields: List[str])
        """
        computed_hash = CryptoEngine.compute_hash(current_payload)
        is_valid = (computed_hash == original_hash)
        
        tampered_fields = []
        if not is_valid:
            # Tamper detected!
            tampered_fields.append("cryptographic_hash_mismatch")
        return is_valid, computed_hash, tampered_fields


class Block:
    """Represents an immutable ledger block containing a land transaction or mutation event."""
    def __init__(self, index: int, previous_hash: str, timestamp: float, action: str, data: Dict[str, Any]):
        self.index = index
        self.previous_hash = previous_hash
        self.timestamp = timestamp
        self.action = action
        self.data = data
        self.hash = self.calculate_hash()

    def calculate_hash(self) -> str:
        block_content = {
            "index": self.index,
            "previous_hash": self.previous_hash,
            "timestamp": self.timestamp,
            "action": self.action,
            "data": self.data
        }
        return CryptoEngine.compute_hash(block_content)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "index": self.index,
            "previous_hash": self.previous_hash,
            "timestamp": self.timestamp,
            "action": self.action,
            "data": self.data,
            "hash": self.hash
        }


class ImmutableLedger:
    """
    Simulated Immutable Cryptographic Block Ledger for TerraTrust.
    Guarantees transparent provenance and auditability of all deeds and khatians.
    """
    def __init__(self):
        self.chain: List[Block] = []
        self._create_genesis_block()

    def _create_genesis_block(self):
        genesis_data = {
            "message": "TerraTrust National LandTech Immutable Ledger Genesis Block",
            "authority": "গণপ্রজাতন্ত্রী বাংলাদেশ সরকার - ভূমি মন্ত্রণালয়",
            "jurisdiction": "Bangladesh e-Governance Standard 2026"
        }
        genesis_block = Block(
            index=0,
            previous_hash="0" * 64,
            timestamp=1728633600.0,
            action="GENESIS",
            data=genesis_data
        )
        self.chain.append(genesis_block)

    def get_latest_block(self) -> Block:
        return self.chain[-1]

    def add_block(self, action: str, data: Dict[str, Any]) -> Block:
        latest = self.get_latest_block()
        new_block = Block(
            index=len(self.chain),
            previous_hash=latest.hash,
            timestamp=time.time(),
            action=action,
            data=data
        )
        self.chain.append(new_block)
        return new_block

    def is_chain_valid(self) -> bool:
        """Audits the complete chain from genesis to tip to confirm zero tampering."""
        for i in range(1, len(self.chain)):
            current = self.chain[i]
            previous = self.chain[i - 1]

            if current.hash != current.calculate_hash():
                return False
            if current.previous_hash != previous.hash:
                return False
        return True

    def get_all_blocks(self) -> List[Dict[str, Any]]:
        return [b.to_dict() for b in self.chain]

# Global instance for runtime lifecycle
ledger_instance = ImmutableLedger()
