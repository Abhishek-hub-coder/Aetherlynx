import os
import re
import sys

def check_file_for_hardcoded_secrets(filepath, variable_name):
    if not os.path.exists(filepath):
        print(f"[-] File not found: {filepath}")
        return False
        
    with open(filepath, 'r') as f:
        content = f.read()

    # Search for variable assignment
    # e.g., JWT_SECRET = "..." or JWT_SECRET = '...' or JWT_SECRET = os.getenv("...", "fallback")
    pattern = rf"{variable_name}\s*=\s*(.*)"
    matches = re.findall(pattern, content)
    
    if not matches:
        print(f"[?] Variable {variable_name} assignment not found in {filepath}")
        return True

    safe = True
    for match in matches:
        match_clean = match.strip()
        # Remove os.getenv(...) calls to ignore environment variable name literals
        match_no_env = re.sub(r"os\.getenv\(\s*['\"][^'\"]*['\"]\s*\)", "", match_clean)
        # If it has a string literal like "something" or 'something'
        if re.search(r"['\"][a-zA-Z0-9_-]{12,}['\"]", match_no_env):
            # Check if it is within an os.getenv fallback (if anything remains)
            if "getenv" in match_no_env:
                print(f"[!] Warning: Possible fallback secret found in {filepath} for {variable_name}: {match_clean}")
                safe = False
            else:
                print(f"[X] Violation: Hardcoded secret found in {filepath} for {variable_name}: {match_clean}")
                safe = False
        # Double check for common fallback syntax: or "default"
        if "or" in match_clean and re.search(r"['\"].*['\"]", match_clean):
            print(f"[X] Violation: Hardcoded secret fallback via 'or' found in {filepath} for {variable_name}: {match_clean}")
            safe = False

    return safe

def run_audit():
    print("🛡️ Running AetherLynx Security Auditing Scan...\n")
    success = True

    # 1. JWT Secret Review in main.py
    main_path = "wps_backend/main.py"
    print(f"[+] Scanning {main_path} for hardcoded JWT_SECRET...")
    if check_file_for_hardcoded_secrets(main_path, "JWT_SECRET"):
        print("🟢 PASS: No hardcoded JWT_SECRET found in main.py")
    else:
        success = False

    # 2. JWT Secret Review in database.py
    db_path = "wps_backend/database.py"
    print(f"[+] Scanning {db_path} for hardcoded JWT_SECRET...")
    if check_file_for_hardcoded_secrets(db_path, "JWT_SECRET"):
        print("🟢 PASS: No hardcoded JWT_SECRET found in database.py")
    else:
        success = False

    # 3. AES Vault Key Review in document_vault.py
    vault_path = "wps_backend/document_vault.py"
    print(f"[+] Scanning {vault_path} for hardcoded AES keys...")
    if check_file_for_hardcoded_secrets(vault_path, "ENCRYPTION_KEY"):
        print("🟢 PASS: No hardcoded AES ENCRYPTION_KEY found in document_vault.py")
    else:
        success = False

    # 4. Anthropic API Key Review in regulatory_crawler.py
    crawler_path = "wps_backend/regulatory_crawler.py"
    print(f"[+] Scanning {crawler_path} for hardcoded ANTHROPIC_API_KEY...")
    if check_file_for_hardcoded_secrets(crawler_path, "ANTHROPIC_API_KEY"):
        print("🟢 PASS: No hardcoded ANTHROPIC_API_KEY found in regulatory_crawler.py")
    else:
        success = False


    # 4. Check that no git-committed .env files contain AETHER_VAULT_KEY or JWT_SECRET
    print("[+] Checking for active env key leakage...")
    for root, dirs, files in os.walk("."):
        if ".git" in root or "node_modules" in root or "__pycache__" in root or ".venv" in root:
            continue
        for file in files:
            if file == ".env":
                env_path = os.path.join(root, file)
                with open(env_path, 'r') as f:
                    lines = f.readlines()
                for line in lines:
                    if ("JWT_SECRET" in line or "AETHER_VAULT_KEY" in line) and not line.strip().startswith("#"):
                        # If this is in the backend/ folder which will be deleted, warn but do not fail yet
                        if "backend/" in env_path:
                            print(f"[!] Warning: Deprecated Node backend .env contains secrets: {env_path}")
                        else:
                            print(f"[X] Violation: Active env file contains secrets: {env_path} -> {line.strip()}")
                            success = False

    # 5. Check that no non-development env files set ALLOW_SELF_APPROVAL to true
    print("[+] Checking for ALLOW_SELF_APPROVAL safety...")
    for root, dirs, files in os.walk("."):
        if ".git" in root or "node_modules" in root or "__pycache__" in root or ".venv" in root:
            continue
        for file in files:
            if file.startswith(".env"):
                # Allow ALLOW_SELF_APPROVAL=true only in dev/test/local env files
                if any(x in file for x in ["test", "dev", "local"]):
                    continue
                env_path = os.path.join(root, file)
                try:
                    with open(env_path, 'r') as f:
                        lines = f.readlines()
                    for line in lines:
                        if "ALLOW_SELF_APPROVAL" in line and "true" in line.lower() and not line.strip().startswith("#"):
                            print(f"[X] Violation: Non-development env file contains ALLOW_SELF_APPROVAL=true: {env_path} -> {line.strip()}")
                            success = False
                except Exception as e:
                    print(f"[!] Warning: Could not read env file {env_path}: {str(e)}")

    # 6. Dependency Audit check
    print("[+] Running dependency audit check...")
    import subprocess
    pip_audit_installed = False
    check_skipped = False
    
    try:
        # Check if pip-audit command is available in path
        subprocess.run(["pip-audit", "--version"], stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)
        pip_audit_installed = True
    except (subprocess.CalledProcessError, FileNotFoundError):
        pass

    if pip_audit_installed:
        print("[+] Running pip-audit against requirements.txt...")
        res = subprocess.run(["pip-audit", "-r", "wps_backend/requirements.txt"], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        if res.returncode == 0:
            print("🟢 Dependency audit: No vulnerabilities found!")
        else:
            print("❌ Dependency audit: Vulnerabilities detected!")
            print(res.stdout)
            success = False
    else:
        print("⚠️ pip-audit is not installed locally. Skipping automated CVE scanning.")
        check_skipped = True

    print("\n-------------------------------------------")
    if not success:
        print("❌ Security Audit Scan FAILED with violations.")
        sys.exit(1)
    elif check_skipped:
        print("⚠️ Security Audit Scan INCOMPLETE: Skipped dependency scan checks.")
        sys.exit(2)
    else:
        print("✨ Security Audit Scan PASSED successfully!")
        sys.exit(0)

if __name__ == "__main__":
    run_audit()
