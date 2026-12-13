import json
import re
import shutil
import sys
import zipfile
import xml.etree.ElementTree as ET

def try_ocr_pdf(path: str) -> str:
    if not shutil.which("tesseract"):
        return ""
    try:
        import pytesseract
        from PIL import Image
    except ImportError:
        return ""

    try:
        import fitz

        doc = fitz.open(path)
        texts = []
        for page in doc[:10]:
            pix = page.get_pixmap(dpi=200)
            mode = "RGB" if pix.n < 4 else "RGBA"
            img = Image.frombytes(mode, [pix.width, pix.height], pix.samples)
            txt = pytesseract.image_to_string(img) or ""
            if txt.strip():
                texts.append(txt)
        return "\n".join(texts).strip()
    except ImportError:
        pass
    except Exception:
        return ""

    try:
        from pdf2image import convert_from_path

        images = convert_from_path(path, dpi=200, first_page=1, last_page=10)
        texts = [pytesseract.image_to_string(img) or "" for img in images]
        return "\n".join(t for t in texts if t.strip()).strip()
    except Exception:
        return ""

def extract_pdf(path: str):
    has_images = False
    text_parts = []
    engine_used = "python (pdf)"

    try:
        from pypdf import PdfReader

        reader = PdfReader(path)
        if reader.is_encrypted:
            try:
                res = reader.decrypt("")
                if res == 0:
                    return {
                        "error": "This PDF is password-protected. Please remove the password protection and upload again.",
                        "code": "ENCRYPTED_PDF",
                    }
            except Exception:
                return {
                    "error": "This PDF is password-protected. Please remove the password protection and upload again.",
                    "code": "ENCRYPTED_PDF",
                }
        for page in reader.pages:
            try:
                if getattr(page, "images", None) and len(page.images) > 0:
                    has_images = True
            except Exception:
                pass
    except Exception as e:
        err_msg = str(e).lower()
        if "password" in err_msg or "encrypt" in err_msg:
            return {
                "error": "This PDF is password-protected. Please unlock it before uploading.",
                "code": "ENCRYPTED_PDF",
            }
        if "eof marker" in err_msg or "stream has ended" in err_msg or "invalid pdf" in err_msg:
            return {
                "error": "This PDF file appears corrupted or incomplete and cannot be read.",
                "code": "CORRUPTED_FILE",
            }

    try:
        import fitz

        doc = fitz.open(path)
        if doc.is_encrypted:
            return {
                "error": "This PDF is password-protected. Please unlock it before uploading.",
                "code": "ENCRYPTED_PDF",
            }
        for page in doc:
            if page.get_images():
                has_images = True
            txt = page.get_text("text") or ""
            if txt.strip():
                text_parts.append(txt)
        engine_used = "python (pymupdf)"
    except ImportError:
        try:
            import pdfplumber

            with pdfplumber.open(path) as pdf:
                for page in pdf.pages:
                    if getattr(page, "images", None):
                        has_images = True
                    txt = page.extract_text(x_tolerance=2, y_tolerance=3) or ""
                    if txt.strip():
                        text_parts.append(txt)
            engine_used = "python (pdfplumber)"
        except Exception as e:
            err_msg = str(e).lower()
            if "password" in err_msg or "encrypt" in err_msg:
                return {
                    "error": "This PDF is password-protected. Please unlock it before uploading.",
                    "code": "ENCRYPTED_PDF",
                }
            try:
                from pypdf import PdfReader

                reader = PdfReader(path)
                for page in reader.pages:
                    txt = page.extract_text() or ""
                    if txt.strip():
                        text_parts.append(txt)
                engine_used = "python (pypdf)"
            except Exception:
                return {
                    "error": "Could not read this PDF file. It may be corrupted or use an unsupported PDF encoding.",
                    "code": "CORRUPTED_FILE",
                }

    joined = "\n".join(text_parts).strip()

    if len(joined) < 20:
        ocr_text = try_ocr_pdf(path)
        if len(ocr_text) >= 20:
            return {"text": ocr_text, "engine": "python (ocr-tesseract)", "ocrUsed": True}
        if has_images:
            return {
                "error": "This appears to be a scanned or image-based PDF with no selectable text (and local Tesseract OCR is not installed). Please upload a text-based PDF/DOCX or enter your details manually.",
                "code": "SCANNED_PDF",
                "isScanned": True,
            }
        return {
            "error": "No readable text could be extracted from this PDF. It may be blank or image-only.",
            "code": "SCANNED_PDF",
            "isScanned": True,
        }

    return {"text": joined, "engine": engine_used, "ocrUsed": False}

def extract_docx(path: str):
    try:
        import docx

        doc = docx.Document(path)
        lines = []
        for section in doc.sections:
            for p in section.header.paragraphs:
                if p.text.strip():
                    lines.append(p.text.strip())
        for p in doc.paragraphs:
            if p.text.strip():
                lines.append(p.text.strip())
        for table in doc.tables:
            for row in table.rows:
                row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
                if row_text:
                    lines.append(row_text)
        joined = "\n".join(lines).strip()
        if len(joined) < 10:
            return {
                "error": "This DOCX document appears to contain no readable text.",
                "code": "EMPTY_FILE",
            }
        return {"text": joined, "engine": "python (python-docx)"}
    except ImportError:
        try:
            with zipfile.ZipFile(path) as zf:
                if "word/document.xml" not in zf.namelist():
                    return {
                        "error": "Invalid DOCX file: missing word/document.xml.",
                        "code": "CORRUPTED_FILE",
                    }
                xml_parts = []
                for name in zf.namelist():
                    if name == "word/document.xml" or name.startswith("word/header"):
                        xml_parts.append(zf.read(name))
            ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
            paras = []
            for xml_content in xml_parts:
                tree = ET.fromstring(xml_content)
                for p in tree.findall(".//w:p", ns):
                    texts = [t.text for t in p.findall(".//w:t", ns) if t.text]
                    if texts:
                        line = "".join(texts).strip()
                        if line:
                            paras.append(line)
            joined = "\n".join(paras).strip()
            if len(joined) < 10:
                return {
                    "error": "This DOCX file contains no readable text (it may only contain embedded images).",
                    "code": "EMPTY_FILE",
                }
            return {"text": joined, "engine": "python (docx-xml)"}
        except zipfile.BadZipFile:
            return {
                "error": "This DOCX file appears corrupted and cannot be opened.",
                "code": "CORRUPTED_FILE",
            }
    except Exception:
        return {
            "error": "Failed to read this DOCX file. Please verify the file is valid and uncorrupted.",
            "code": "CORRUPTED_FILE",
        }

def main():
    if len(sys.argv) < 2:
        print(json.dumps({"error": "No file path provided", "code": "BAD_INPUT"}))
        sys.exit(1)
    file_path = sys.argv[1]
    lower = file_path.lower()
    try:
        if lower.endswith(".pdf"):
            result = extract_pdf(file_path)
        elif lower.endswith(".docx"):
            result = extract_docx(file_path)
        else:
            with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                raw = f.read().strip()
            result = {"text": raw, "engine": "python (plain-text)"}

        if "error" in result:
            print(json.dumps(result))
            sys.exit(0)

        result["text"] = re.sub(r"\r\n?", "\n", result.get("text", "")).strip()
        print(json.dumps(result))
    except Exception as e:
        print(json.dumps({"error": str(e), "code": "PARSE_ERROR"}))
        sys.exit(1)

if __name__ == "__main__":
    main()
