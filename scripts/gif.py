"""Grava assets/img/presente.gif a partir da página (index.html?gif=1).

Requisitos: Python 3, `pip install playwright pillow numpy && playwright install chromium`.
Opcional (deixa o arquivo ~40% menor): gifsicle no PATH ou na variável GIFSICLE.
Uso:  npm run build && python3 scripts/gif.py

A página expõe window.renderAt(t): o script congela todas as animações no tempo t,
tira um print e repete. Assim cada quadro sai exato, sem depender da velocidade da máquina.
"""
import asyncio, os, shutil, subprocess, sys, tempfile
import numpy as np
from pathlib import Path
from PIL import Image
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets/img/presente.gif'
W, H = 560, 460          # tamanho do GIF (largura do e-mail menos as margens)
FPS = 15
DURACAO = 6.0            # segundos: pula e gira → abre → "?" flutuando
SCALE = 2                # renderiza em 2x e reduz, para bordas mais suaves
FUNDO = (0, 153, 93)     # #00995d — precisa sair exato para o GIF sumir no fundo do e-mail
CORES = 160


async def gravar(pasta: Path):
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=SCALE)
        # imagens hospedadas → arquivos locais (a gravação funciona offline)
        async def local(route):
            nome = route.request.url.split('/')[-1].split('?')[0]
            arq = ROOT / 'assets/img' / nome
            if arq.exists():
                await route.fulfill(path=str(arq))
            else:
                await route.abort()
        await pg.route('http*://**/assets/img/*', local)
        await pg.goto((ROOT / 'index.html').as_uri() + '?gif=1')
        await pg.wait_for_timeout(400)
        total = int(DURACAO * FPS) + 1
        for i in range(total):
            await pg.evaluate(f'renderAt({i / FPS})')
            await pg.screenshot(path=str(pasta / f'f{i:04d}.png'))
        await b.close()
    return total


def montar(pasta: Path, total: int):
    quadros = [Image.open(pasta / f'f{i:04d}.png').convert('RGB').resize((W, H), Image.LANCZOS) for i in range(total)]
    # paleta única: cores dos quadros-chave + o verde do fundo exato no índice 0
    amostra = Image.new('RGB', (W, H * 6))
    for k, idx in enumerate([0, total // 5, total * 2 // 5, total * 3 // 5, total * 4 // 5, total - 1]):
        amostra.paste(quadros[idx], (0, H * k))
    pal = amostra.quantize(CORES, method=Image.Quantize.MEDIANCUT).getpalette()[: CORES * 3]
    cores = [tuple(pal[i:i + 3]) for i in range(0, len(pal), 3)]
    perto = min(range(len(cores)), key=lambda i: sum((a - b) ** 2 for a, b in zip(cores[i], FUNDO)))
    cores[perto] = FUNDO  # a cor mais próxima do fundo vira o verde exato
    flat = [c for cor in cores for c in cor] + [0, 0, 0] * (256 - len(cores))
    pal_np = np.array(cores, dtype=np.int32)
    # cor mais próxima pixel a pixel, sem pontilhado (o Pillow arredonda e o fundo sairia #00985c):
    # o fundo fica liso e exato (some no e-mail) e o arquivo fica bem menor
    frames = []
    for q in quadros:
        px = np.asarray(q, dtype=np.int32).reshape(-1, 3)
        idx = np.empty(len(px), dtype=np.uint8)
        for a in range(0, len(px), 65536):
            bloco = px[a:a + 65536]
            idx[a:a + 65536] = ((bloco[:, None, :] - pal_np[None, :, :]) ** 2).sum(2).argmin(1)
        f = Image.fromarray(idx.reshape(H, W), 'P')
        f.putpalette(flat)
        frames.append(f)
    frames[0].save(OUT, save_all=True, append_images=frames[1:], duration=round(1000 / FPS),
                   optimize=False, disposal=1)  # sem loop: toca uma vez e para no "?"


def main():
    with tempfile.TemporaryDirectory() as tmp:
        pasta = Path(tmp)
        n = asyncio.run(gravar(pasta))
        montar(pasta, n)
        gifsicle = os.environ.get('GIFSICLE') or shutil.which('gifsicle')
        if gifsicle:
            subprocess.run([gifsicle, '-O3', '--lossy=40', '-b', str(OUT)], check=True)
        print(f'✓ {OUT.relative_to(ROOT)}  {n} quadros  {OUT.stat().st_size / 1024:.0f} KB')


if __name__ == '__main__':
    main()
