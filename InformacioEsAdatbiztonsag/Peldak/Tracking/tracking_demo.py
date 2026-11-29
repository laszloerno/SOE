#!/usr/bin/env python3
"""
Süti Audit és Böngészős Ujjlenyomat (Fingerprint) Demonstrációs Script
Információbiztonság és Adatvédelem Labor
"""

import hashlib
import json

def audit_cookie(cookie_name, flags):
    """Süti biztonsági beállításainak ellenőrzése."""
    print(f"\n🔍 Süti ellenőrzése: [{cookie_name}]")
    is_secure = flags.get("Secure", False)
    is_httponly = flags.get("HttpOnly", False)
    samesite = flags.get("SameSite", "None")
    
    print(f"  • Secure attribútum   : {'✅ VAN' if is_secure else '❌ HIÁNYZIK (Veszélyes!)'}")
    print(f"  • HttpOnly attribútum : {'✅ VAN' if is_httponly else '❌ HIÁNYZIK (XSS veszély!)'}")
    print(f"  • SameSite beállítás  : {samesite}")
    
    if is_secure and is_httponly and samesite in ["Strict", "Lax"]:
        print("  🟢 AUDIT EREDMÉNY: MEGFELELŐ BIZTONSÁGI ATTRIBÚTUMOK.")
    else:
        print(f"  ⚠️ AUDIT EREDMÉNY: HÁLÓZATI SÉRÜLÉKENYSÉG ÉSZLELVE A [{cookie_name}] SÜTINÉL!")

def generate_browser_fingerprint(client_components):
    """Böngésző- és eszközparaméterekből SHA-256 fingerprint képzése."""
    print("\n" + "=" * 60)
    print(" BÖNGÉSZŐS UJJLENYOMAT (FINGERPRINT) KÉPZÉS")
    print("=" * 60)
    print("--- BEGYŰJTÖTT ESZKÖZ- PARAMÉTEREK ---")
    
    raw_str = ""
    for k, v in client_components.items():
        print(f"  • {k:<25}: {v}")
        raw_str += f"{k}:{v}|"
        
    fingerprint_hash = hashlib.sha256(raw_str.encode('utf-8')).hexdigest()
    print("-" * 60)
    print(f"🔑 GENERÁLT ESZKÖZ-UJJLENYOMAT HASH:\n{fingerprint_hash}")
    print("-" * 60)
    return fingerprint_hash

if __name__ == "__main__":
    # 1. Süti Audit Szimuláció
    print("=" * 60)
    print(" SÜTI BIZTONSÁGI ATTRIBÚTUM AUDIT")
    print("=" * 60)
    
    audit_cookie("session_id", {"Secure": True, "HttpOnly": True, "SameSite": "Strict"})
    audit_cookie("remember_me", {"Secure": False, "HttpOnly": False, "SameSite": "None"})
    
    # 2. Fingerprinting Szimuláció
    params = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Screen-Resolution": "1920x1080 (24-bit color)",
        "Timezone": "UTC+1 (Europe/Budapest)",
        "Language": "hu-HU, hu;q=0.9, en-US;q=0.8",
        "Installed-Fonts": "Arial, Times New Roman, Verdana, Georgia, Segoe UI",
        "WebGL-Renderer": "ANGLE (NVIDIA GeForce RTX 3060 Direct3D11)",
        "AudioContext-Hash": "124.89104829"
    }
    generate_browser_fingerprint(params)
