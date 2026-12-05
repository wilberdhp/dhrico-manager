"""Post-proceso del docx: parchar footers (PAGE \\* ROMAN / \\* arabic) y quitar pgNumType vacío.
Sigue toc.md § Footer Field Instruction / Multi-Section Page Numbering."""
import re
import sys
import zipfile
import shutil
import tempfile
import os

DOCX = "/home/z/my-project/download/Informe de Pruebas DHRICO SalesPro.docx"

tmp = tempfile.mkdtemp()
with zipfile.ZipFile(DOCX) as z:
    z.extractall(tmp)

doc_path = os.path.join(tmp, "word", "document.xml")
rels_path = os.path.join(tmp, "word", "_rels", "document.xml.rels")
with open(doc_path, encoding="utf-8") as f:
    doc = f.read()
with open(rels_path, encoding="utf-8") as f:
    rels = f.read()

# 1. Quitar pgNumType vacíos (confunden a WPS)
doc, n_pg = re.subn(r"<w:pgNumType/>", "", doc)

# 2. Mapear rId -> archivo footer
rid_to_target = dict(re.findall(r'<Relationship[^>]*Id="([^"]+)"[^>]*Target="(footer\d+\.xml)"', rels))

# 3. Por cada sectPr: detectar fmt de pgNumType y parchear su footer
fmt_by_footer = {}
for sect in re.findall(r"<w:sectPr[^>]*>.*?</w:sectPr>", doc, flags=re.S):
    m_fmt = re.search(r'<w:pgNumType[^>]*w:fmt="([^"]+)"', sect)
    for rid in re.findall(r'<w:footerReference[^>]*r:id="([^"]+)"', sect):
        target = rid_to_target.get(rid)
        if target and m_fmt:
            fmt_by_footer[target] = m_fmt.group(1)

patched = []
for target, fmt in fmt_by_footer.items():
    switch = "ROMAN" if "oman" in fmt or "ROMAN" in fmt.upper() else "arabic"
    fpath = os.path.join(tmp, "word", target)
    with open(fpath, encoding="utf-8") as f:
        fx = f.read()
    fx2, n = re.subn(
        r"(<w:instrText[^>]*>)\s*PAGE\s*(</w:instrText>)",
        rf"\1 PAGE \\* {switch} \\* MERGEFORMAT \2",
        fx,
    )
    if n:
        with open(fpath, "w", encoding="utf-8") as f:
            f.write(fx2)
        patched.append((target, switch, n))

with open(doc_path, "w", encoding="utf-8") as f:
    f.write(doc)

# Reempaquetar
out = DOCX
newzip = out + ".new"
with zipfile.ZipFile(newzip, "w", zipfile.ZIP_DEFLATED) as z:
    for root, _, files in os.walk(tmp):
        for name in files:
            full = os.path.join(root, name)
            z.write(full, os.path.relpath(full, tmp))
shutil.move(newzip, out)
shutil.rmtree(tmp)

print(f"pgNumType vacíos eliminados: {n_pg}")
print(f"Footers parchados: {patched}")
