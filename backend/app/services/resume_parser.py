from __future__ import annotations

import io
import re
import zipfile
from pathlib import Path
from xml.etree import ElementTree

import fitz


def _extract_docx_text(data: bytes) -> str:
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        xml_bytes = archive.read("word/document.xml")
    root = ElementTree.fromstring(xml_bytes)
    texts = [node.text for node in root.iter() if node.tag.endswith("}t") and node.text]
    return " ".join(texts)


def _extract_pdf_text(data: bytes) -> str:
    document = fitz.open(stream=data, filetype="pdf")
    text = "\n".join(page.get_text() for page in document)
    document.close()
    return text


def parse_resume_file(filename: str, data: bytes) -> str:
    ext = Path(filename).suffix.lower()
    if ext == ".pdf":
        return _extract_pdf_text(data)
    if ext == ".docx":
        return _extract_docx_text(data)
    return data.decode("utf-8", errors="ignore")


def infer_level_from_text(text: str) -> str:
    lowered = text.lower()
    matches = re.findall(r"(\d+(?:\.\d+)?)\+?\s*(?:years|yrs)", lowered)
    years = max((float(item) for item in matches), default=0.0)
    if years >= 8:
        return "veteran"
    if years >= 2:
        return "experienced"
    return "fresher"
