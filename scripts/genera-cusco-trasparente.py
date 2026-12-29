#!/usr/bin/env python3
"""Scontorna Cusco Ghana: da sfondo bianco opaco ad alfa reale (20261229b).

Legge il WebP incorporato in brand/cusco-ghana.svg (sorgente 384x384),
toglie lo sfondo bianco e l'ombra a terra con flood-fill dal bordo sui
pixel chiari quasi neutri (la pelliccia e' calda, saturazione piu' alta),
toglie anche le tasche bianche chiuse (tra le gambe, tra braccio e muso),
erode il bordo di 1px, sfuma l'alfa sui 2px esterni e decontamina il
bianco (defringe: colore = (c - (1-a)*253) / a). Riscrive
brand/cusco-ghana.svg (384) e brand/cusco-ghana-192.svg (192) con lo
stesso disegno e trasparenza vera: niente alone bianco su fondo scuro.

Uso: python3 scripts/genera-cusco-trasparente.py
Richiede Pillow, numpy, scipy (solo per rigenerare l'asset, non a runtime).
"""
import base64
import io
import re
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
SVG = ROOT / "brand" / "cusco-ghana.svg"
SVG192 = ROOT / "brand" / "cusco-ghana-192.svg"


def scontorna(rgb: np.ndarray) -> np.ndarray:
    a = rgb.astype(np.float32)
    mn, sat = a.min(2), a.max(2) - a.min(2)
    # Sfondo: bianco/quasi bianco neutro + ombra a terra (neutra, piu' scura).
    cand = ((mn >= 198) & (sat <= 22)) | ((mn >= 150) & (sat <= 10))
    lab, _ = ndimage.label(cand)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))
    # Tasche bianche chiuse dentro la sagoma (tra gambe/braccio): componenti
    # quasi bianche grandi, mai gli occhi (piccoli) ne' la camicia (satura).
    cand2 = (mn >= 205) & (sat <= 20)
    lab2, n2 = ndimage.label(cand2)
    for i in range(1, n2 + 1):
        m = lab2 == i
        if m.sum() > 100:
            bg |= m
    alpha = np.where(bg, 0.0, 255.0).astype(np.float32)
    dist = ndimage.distance_transform_edt(~bg)
    edge = (~bg) & (dist <= 2.5)
    score = np.clip((mn - 170) / 85, 0, 1) * np.clip(1 - sat / 45, 0, 1)
    alpha[edge] = 255 * (1 - 0.85 * score[edge])
    alpha[(~bg) & (dist <= 1.01)] *= 0.55  # erosione bordo 1px
    alpha = np.clip(alpha, 0, 255)
    af = alpha / 255
    out = a.copy()
    semi = (af > 0.02) & (af < 0.98)
    for c in range(3):  # defringe anti-bianco
        out[..., c] = np.where(
            semi, np.clip((a[..., c] - (1 - af) * 253) / np.maximum(af, 0.02), 0, 255), a[..., c]
        )
    return np.dstack([out, alpha]).astype(np.uint8)


def svg_con_webp(img: Image.Image, size: int) -> str:
    buf = io.BytesIO()
    img.save(buf, "WEBP", quality=92, method=6)
    b64 = base64.b64encode(buf.getvalue()).decode()
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" '
        f'viewBox="0 0 {size} {size}"><image width="{size}" height="{size}" '
        f'href="data:image/webp;base64,{b64}"/></svg>\n'
    )


def main() -> None:
    src = SVG.read_text()
    raw = base64.b64decode(re.search(r"base64,([A-Za-z0-9+/=]+)", src).group(1))
    im = Image.open(io.BytesIO(raw)).convert("RGB")
    assert im.size == (384, 384), im.size
    rgba = Image.fromarray(scontorna(np.asarray(im)), "RGBA")
    # Se la sorgente e' gia' trasparente lo script non va rieseguito a vuoto:
    # il flood-fill su RGB convertito tratterebbe il nero trasparente come pelo.
    corners = [rgba.getpixel(p)[3] for p in [(0, 0), (383, 0), (0, 383), (383, 383)]]
    assert corners == [0, 0, 0, 0], corners
    SVG.write_text(svg_con_webp(rgba, 384))
    SVG192.write_text(svg_con_webp(rgba.resize((192, 192), Image.LANCZOS), 192))
    print(f"OK {SVG.name} + {SVG192.name}: angoli trasparenti, alfa reale")


if __name__ == "__main__":
    main()
