#!/usr/bin/env python3
"""Extrae el texto de la plantilla docx con estructura (encabezados, tablas)."""
import sys
from docx import Document
from docx.table import Table
from docx.text.paragraph import Paragraph

def iter_block_items(parent):
    from docx.oxml.ns import qn
    body = parent.element.body
    for child in body.iterchildren():
        if child.tag == qn('w:p'):
            yield Paragraph(child, parent)
        elif child.tag == qn('w:tbl'):
            yield Table(child, parent)

path = sys.argv[1]
doc = Document(path)
for block in iter_block_items(doc):
    if isinstance(block, Paragraph):
        style = block.style.name if block.style else ''
        text = block.text.strip()
        if text:
            print(f"[{style}] {text}")
    else:
        print("=== TABLE ===")
        for row in block.rows:
            cells = [c.text.strip().replace('\n', ' / ') for c in row.cells]
            print(" | ".join(cells))
        print("=== END TABLE ===")
