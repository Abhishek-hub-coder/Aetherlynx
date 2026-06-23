#!/usr/bin/env python3
"""
SQLCipher Migration Script
Encrypts plaintext SQLite databases to SQLCipher-encrypted format.
"""

import os
import shutil
import sys
import logging
import argparse
from pathlib import Path

# Plain SQLite for source reads
import sqlite3 as std_sqlite
# SQLCipher for destination writes and verification
import sqlcipher3 as sqlcipher

logging.basicConfig(level=logging.INFO, format='%(message)s')
logger = logging.getLogger(__name__)


def get_encryption_key() -> str:
    key = os.getenv("DB_ENCRYPTION_KEY")
    if not key or len(key) != 64:
        logger.error("❌ DB_ENCRYPTION_KEY must be set to a 64-character hex string")
        sys.exit(1)
    return key


def find_plaintext_dbs(root_dir: Path) -> list[Path]:
    """Find all .db files that are not already encrypted (no _enc suffix, no .bak)."""
    return [
        p for p in root_dir.glob("*.db")
        if not p.name.endswith(("_enc.db", ".bak"))
    ]


def encrypt_db(db_path: Path, key: str, dry_run: bool = False) -> bool:
    """Encrypt a single database using sqlcipher_export('main', 'plaintext').
    Returns True on success, False otherwise.
    """
    if not db_path.exists():
        logger.error(f"❌ Database not found: {db_path}")
        return False

    db_path = db_path.resolve()
    dir_name = db_path.parent
    stem = db_path.stem

    enc_path = dir_name / f"{stem}_enc.db"
    bak_path = dir_name / f"{stem}.bak"

    if dry_run:
        logger.info(f"[DRY RUN] Would encrypt {db_path} → {enc_path}")
        return True

    try:
        # Backup original
        shutil.copy2(db_path, bak_path)
        logger.info(f"✅ Backed up {db_path} → {bak_path}")

        # Remove any stale encrypted file
        if enc_path.exists():
            enc_path.unlink()

        # Open destination as SQLCipher
        dest_conn = sqlcipher.connect(str(enc_path))
        dest_conn.execute(f"PRAGMA key = '{key}';")
        dest_conn.execute("PRAGMA journal_mode=WAL;")

        # Attach plaintext source and export FROM it INTO main (encrypted)
        dest_conn.execute(f"ATTACH DATABASE '{str(db_path)}' AS plaintext KEY '';")
        dest_conn.execute("SELECT sqlcipher_export('main', 'plaintext');")  # FROM plaintext → INTO main
        dest_conn.execute("DETACH DATABASE plaintext;")

        dest_conn.commit()
        dest_conn.close()

        logger.info(f"[INFO] Encrypted file ready: {enc_path} ({enc_path.stat().st_size} bytes)")
        os.replace(str(enc_path), str(db_path))
        logger.info(f"✅ [SUCCESS] Encrypted and replaced: {db_path}")
        return True

    except Exception as e:
        logger.error(f"❌ Failed to encrypt {db_path}: {e}")
        if enc_path.exists():
            enc_path.unlink()
        return False


def verify_db(db_path: Path, key: str) -> tuple[bool, int, str]:
    """
    Open a database with the provided key and confirm it is readable.
    Returns (success, table_count, error_message).
    """
    try:
        conn = sqlcipher.connect(str(db_path))
        conn.execute(f"PRAGMA key = '{key}';")
        # integrity_check confirms file is not corrupted
        integrity = conn.execute("PRAGMA integrity_check;").fetchone()[0]
        tables = conn.execute(
            "SELECT name FROM sqlite_master WHERE type='table';"
        ).fetchall()
        conn.close()
        if integrity != "ok":
            return False, 0, f"integrity_check failed: {integrity}"
        return True, len(tables), ""
    except Exception as e:
        return False, 0, str(e)


def main():
    parser = argparse.ArgumentParser(description="Migrate SQLite DBs to SQLCipher")
    parser.add_argument("--dry-run", action="store_true", help="Show what would happen, no changes")
    parser.add_argument("--execute", action="store_true", help="Perform the migration")
    parser.add_argument("--verify", action="store_true", help="Verify all .db files are readable with the current key")
    args = parser.parse_args()

    if not (args.dry_run or args.execute or args.verify):
        parser.print_help()
        sys.exit(1)

    key = get_encryption_key()
    script_dir = Path(__file__).resolve().parent
    root_dir = script_dir.parent

    if args.verify:
        dbs = list(root_dir.glob("*.db"))
        if not dbs:
            logger.info("No .db files found to verify.")
            return
        all_ok = True
        print(f"\n{'FILE':<40} {'TABLES':>7}  {'INTEGRITY':<12}  STATUS")
        print("-" * 75)
        for db in sorted(dbs):
            ok, table_count, err = verify_db(db, key)
            status = "✅ OK" if ok else f"❌ FAILED — {err}"
            integrity = "ok" if ok else "FAIL"
            print(f"{db.name:<40} {table_count:>7}  {integrity:<12}  {status}")
            if not ok:
                all_ok = False
        print("-" * 75)
        print(f"\n{'✅ All databases verified successfully.' if all_ok else '❌ One or more databases failed verification.'}\n")
        sys.exit(0 if all_ok else 1)

    dbs = find_plaintext_dbs(root_dir)
    if not dbs:
        logger.info("No plaintext .db files found to migrate.")
        return

    for db in dbs:
        encrypt_db(db, key, dry_run=args.dry_run)


if __name__ == "__main__":
    main()
