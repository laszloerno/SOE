#!/usr/bin/env python3
"""
EXIF és DOCX Metaadat-vizsgálati és -tisztítási Demonstrációs Script
Információbiztonság és Adatvédelem Labor
"""

import os
from PIL import Image
from PIL.ExifTags import TAGS
from docx import Document

def extract_image_exif(image_path):
    """EXIF adatok kinyerése képfájlból."""
    print(f"\n--- EXIF Metaadatok: {os.path.basename(image_path)} ---")
    try:
        img = Image.open(image_path)
        exif_data = img._getexif()
        if not exif_data:
            print("  • Nincsenek EXIF adatok a fájlban.")
            return {}
        
        extracted = {}
        for tag_id, value in exif_data.items():
            tag_name = TAGS.get(tag_id, tag_id)
            extracted[tag_name] = value
            print(f"  • {tag_name}: {value}")
        return extracted
    except Exception as e:
        print(f"  • Hiba az EXIF olvasásakor: {e}")
        return {}

def strip_image_exif(input_path, output_path):
    """EXIF metaadatok eltávolítása képfájlból."""
    try:
        img = Image.open(input_path)
        data = list(img.getdata())
        clean_img = Image.new(img.mode, img.size)
        clean_img.putdata(data)
        clean_img.save(output_path)
        print(f"[✓] Tisztított kép elmentve: {os.path.basename(output_path)}")
    except Exception as e:
        print(f"[❌] Hiba a kép tisztításakor: {e}")

def extract_docx_metadata(docx_path):
    """Dokumentum tulajdonságok kinyerése DOCX fájlból."""
    print(f"\n--- DOCX Metaadatok: {os.path.basename(docx_path)} ---")
    try:
        doc = Document(docx_path)
        cp = doc.core_properties
        print(f"  • Szerző (Author): {cp.author}")
        print(f"  • Utolsó módosító (Last Modified By): {cp.last_modified_by}")
        print(f"  • Cím (Title): {cp.title}")
        print(f"  • Megjegyzések (Comments): {cp.comments}")
        print(f"  • Létrehozva (Created): {cp.created}")
    except Exception as e:
        print(f"  • Hiba a DOCX olvasásakor: {e}")

def strip_docx_metadata(input_path, output_path):
    """Szerzői és metaadatok törlése DOCX fájlból."""
    try:
        doc = Document(input_path)
        cp = doc.core_properties
        cp.author = ""
        cp.last_modified_by = ""
        cp.title = ""
        cp.comments = ""
        doc.save(output_path)
        print(f"[✓] Tisztított DOCX elmentve: {os.path.basename(output_path)}")
    except Exception as e:
        print(f"[❌] Hiba a DOCX tisztításakor: {e}")

if __name__ == "__main__":
    print("=" * 60)
    print(" METAADAT-ELEMZŐ ÉS TISZTÍTÓ DEMONSTRÁCIÓ")
    print("=" * 60)
