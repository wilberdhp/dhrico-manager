#!/usr/bin/env python3
"""Elimina SOLO el elemento <w:hyperlink w:anchor="_Toc1">...</w:hyperlink>
(entrada duplicada sin número de página) del campo TOC, conservando intactos
los marcadores de campo begin/instrText/separate y end, de modo que Word pueda
actualizar la tabla de contenido normalmente."""
import zipfile
import shutil
import sys
import re

path = sys.argv[1] if len(sys.argv) > 1 else '/home/z/my-project/download/Tesis DHRICO SalesPro.docx'
tmp = path + '.tmp'

with zipfile.ZipFile(path, 'r') as zin:
    doc = zin.read('word/document.xml').decode('utf-8')

# Localiza el elemento hyperlink completo (no el párrafo que lo contiene)
m = re.search(r'<w:hyperlink[^>]*w:anchor="_Toc1"[^>]*>.*?</w:hyperlink>', doc, re.S)
if not m:
    print('No se encontró el hyperlink duplicado; sin cambios.')
    sys.exit(0)

removed = m.group(0)
assert 'PAGEREF' in removed and 'Introducción' in removed, 'El elemento localizado no es el esperado'
doc = doc[:m.start()] + doc[m.end():]

with zipfile.ZipFile(path, 'r') as zin, zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED) as zout:
    for item in zin.infolist():
        if item.filename == 'word/document.xml':
            zout.writestr(item, doc.encode('utf-8'))
        else:
            zout.writestr(item, zin.read(item.filename))

shutil.move(tmp, path)
print('Hyperlink duplicado eliminado; campo TOC intacto.')
