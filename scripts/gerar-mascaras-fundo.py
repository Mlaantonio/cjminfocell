"""
Gera as máscaras usadas pela animação do fundo da home (src/components/HeroFundo.tsx).

Extrai as linhas finas e claras de public/fundo.png (trilhas do circuito e contornos dos hexágonos)
e salva PNGs só com canal alfa em public/efeitos/. O brilho animado aparece apenas onde a máscara existe,
por isso ele "corre" exatamente pelas trilhas da imagem.

Uso (precisa do Pillow):  python3 scripts/gerar-mascaras-fundo.py
Se trocar a imagem de fundo, rode de novo e revise as regiões abaixo (coordenadas em pixels de fundo.png).
"""
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter

RAIZ = Path(__file__).resolve().parent.parent
ORIGEM = RAIZ / 'public' / 'fundo.png'
DESTINO = RAIZ / 'public' / 'efeitos'

# Faixa onde ficam as trilhas e os aparelhos que não devem brilhar
FAIXA_TRILHAS = [(0, 285), (330, 285), (560, 225), (1000, 215), (1408, 215), (1408, 470),
                 (1150, 470), (900, 480), (680, 480), (330, 470), (0, 440)]
EXCLUIR_TRILHAS = [(375, 40, 548, 348), (392, 338, 660, 600), (930, 318, 1150, 515), (1150, 250, 1262, 348),
                   (1245, 275, 1325, 365), (130, 225, 345, 315), (705, 140, 860, 250), (590, 420, 705, 505),
                   (345, 355, 395, 405), (1050, 225, 1095, 275), (830, 448, 1010, 505), (935, 175, 1030, 250)]
# Hexágonos e ícones do topo
REGIOES_HEX = [(585, 28, 768, 190), (712, 148, 795, 222), (798, 200, 862, 262), (1248, 278, 1318, 362)]


def linhas_claras(cinza: Image.Image) -> Image.Image:
    """Top-hat morfológico: imagem menos a sua abertura = só estruturas claras e finas."""
    abertura = cinza.filter(ImageFilter.MinFilter(7)).filter(ImageFilter.MaxFilter(7))
    return ImageChops.subtract(cinza, abertura).point(lambda v: 0 if v < 28 else min(255, (v - 28) * 4))


def salvar_alfa(mascara: Image.Image, nome: str) -> None:
    alfa = Image.new('LA', mascara.size)
    alfa.putdata([(255, a) for a in mascara.get_flattened_data()])
    alfa.save(DESTINO / nome, optimize=True)
    print('gerado', DESTINO / nome)


def main() -> None:
    DESTINO.mkdir(parents=True, exist_ok=True)
    cinza = Image.open(ORIGEM).convert('L')
    linhas = linhas_claras(cinza)

    regiao = Image.new('L', cinza.size, 0)
    d = ImageDraw.Draw(regiao)
    d.polygon(FAIXA_TRILHAS, fill=255)
    for r in EXCLUIR_TRILHAS:
        d.rectangle(r, fill=0)
    regiao = regiao.filter(ImageFilter.GaussianBlur(6))
    salvar_alfa(ImageChops.multiply(linhas, regiao).filter(ImageFilter.GaussianBlur(0.6)), 'trilhas.png')

    regiao = Image.new('L', cinza.size, 0)
    d = ImageDraw.Draw(regiao)
    for r in REGIOES_HEX:
        d.rectangle(r, fill=255)
    regiao = regiao.filter(ImageFilter.GaussianBlur(4))
    salvar_alfa(ImageChops.multiply(linhas, regiao).filter(ImageFilter.GaussianBlur(0.6)), 'hexagonos.png')


if __name__ == '__main__':
    main()
