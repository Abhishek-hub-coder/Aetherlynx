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

# Plain SQLite for source
import sqlite3 as std_sqlite
# SQLCipher for destination
import sqlcipher3 as sqlcipher

logging.basicConfig(level=logging.INFO, format='%(message)s')
logger = logging.getLogger(__name__)


def get_encryption_key() -> str:
    key = os.getenv("DB_ENCRYPTION_KEY")
    if not key or len(key) != 64:
        logger.error("❌ DB_ENCRYPTION_KEY environment variable must be set to a 64-character hex string")
        sys.exit(1)
    return key


def find_plaintext_dbs(root_dir: Path) -> list[Path]:
    """Find all .db files that are not already encrypted."""
    return [p for p in root_dir.glob("*.db") if not p.name.endswith(("_enc.db", ".bak"))]


def encrypt_db(db_path: Path, key: str, dry_run: bool = False) -> bool:
    """Encrypt a single database using sqlcipher_export."""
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
        # Backup
        if db_path.exists():
            shutil.copy2(db_path, bak_path)
            logger.info(f"✅ Backed up {db_path} → {bak_path}")

        # Clean any old enc file
        if enc_path.exists():
            enc_path.unlink()

        # Source connection (plain)
        src_conn = std_sqlite.connect(str(db_path))
        src_conn.execute("PRAGMA journal_mode=WAL;")
        src_conn.commit()

        # Destination: SQLCipher
        dest_conn = sqlcipher.connect(str(enc_path))
        dest_conn.execute(f"PRAGMA key = '{key}';")
        dest_conn.execute("PRAGMA journal_mode=WAL;")

        # Export
        dest_conn.execute(f"ATTACH DATABASE '{db_path}' AS plaintext KEY '';")
        dest_conn.execute("SELECT sqlcipher_export('main', 'plaintext');  -- FROM plaintext → INTO main")
        dest_conn.execute("DETACH DATABASE plaintext;")

        dest_conn.commit()
        dest_conn.close()
        src_conn.close()

        # Replace original with encrypted
        if enc_path.exists():
            logger.info(f"[INFO] Encrypted file ready: {enc_path} (size: {enc_path.stat().st_size} bytes)")
            os.replace(str(enc_path), str(db_path))
            logger.info(f"✅ [SUCCESS] Encrypted and replaced: {db_path}")
            return True
        else:
            logger.error(f"❌ Encrypted file not created: {enc_path}")
            return False

    except Exception as e:
        logger.error(f"❌ Failed to encrypt {db_path}: {e}")
        if enc_path.exists():
            enc_path.unlink()
        return False


def main():
    parser = argparse.ArgumentParser(description="Migrate SQLite DBs to SQLCipher")
    parser.add_argument("--dry-run", action="store_true", help="Show what would happen")
    parser.add_argument("--execute", action="store_true", help="Perform the migration")
    parser.add_argument("--verify", action="store_true", help="Verify encrypted DBs")
    args = parser.parse_args()

    if not (args.dry_run or args.execute or args.verify):
        parser.print_help()
        sys.exit(1)

    key = get_encryption_key()
    script_dir = Path(__file__).resolve().parent
    root_dir = script_dir.parent  # Adjust if needed

    dbs = find_plaintext_dbs(root_dir)

    if not dbs:
        logger.info("No plaintext .db files found.")
        return

    if args.dry_run or args.execute:
        for db in dbs:
            encrypt_db(db, key, dry_run=args.dry_run)

    if args.verify:
        logger.info("Verification not fully implemented yet — manual test recommended:")
        logger.info(f"DB_ENCRYPTION_KEY={key} python -c 'import sqlcipher3 as sqlcipher; conn=sqlcipher.connect(\"global_registry.db\"); conn.execute(\"PRAGMA key=\\'{key}\\'\"); print(conn.execute(\"SELECT count(*) FROM sqlite_master\").fetchone())'")

if __name__ == "__main__":
    main()
