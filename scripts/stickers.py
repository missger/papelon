# Genera los stickers propios de Navidad (SVG, viewBox 200×200, trazo de tinta). Licencia: propia (Papelón).
# Uso: python scripts/stickers.py  → public/stickers/navidad/*.svg
from pathlib import Path

K, W, V, R, A, M, C = '#0E0A07', '#FFFCF9', '#1F9D55', '#E4252B', '#FFE100', '#E6007E', '#00A0E3'
CAFE, PIEL, NAR, CAFE2 = '#8A5A3B', '#F2B48A', '#FF8A1F', '#C98A5B'
G = f'fill="none" stroke="{K}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"'

def svg(cuerpo: str) -> str:
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><g stroke="{K}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round">{cuerpo}</g></svg>'

ojos = lambda x1, x2, y, r=6: f'<circle cx="{x1}" cy="{y}" r="{r}" fill="{K}" stroke="none"/><circle cx="{x2}" cy="{y}" r="{r}" fill="{K}" stroke="none"/>'
sonrisa = lambda x, y, w=14: f'<path d="M{x-w} {y} q{w} {w} {2*w} 0" fill="none"/>'

S = {
 'arbol': f'<path d="M100 16 150 78H128l37 50h-27l37 44H25l37-44H35l37-50H50Z" fill="{V}"/><rect x="86" y="172" width="28" height="20" fill="{CAFE}"/>'
          f'<circle cx="78" cy="112" r="9" fill="{R}"/><circle cx="124" cy="96" r="9" fill="{A}"/><circle cx="112" cy="148" r="9" fill="{C}"/><circle cx="70" cy="156" r="9" fill="{M}"/>'
          f'<path d="M100 4l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2Z" fill="{A}" stroke-width="5"/>',
 'regalo': f'<rect x="36" y="88" width="128" height="96" rx="6" fill="{M}"/><rect x="26" y="62" width="148" height="32" rx="6" fill="{M}"/>'
           f'<rect x="88" y="62" width="24" height="122" fill="{A}"/><path d="M100 62c-30-40-62-20-44-4 10 8 44 4 44 4Zm0 0c30-40 62-20 44-4-10 8-44 4-44 4Z" fill="{A}"/>',
 'esfera': f'<path d="M100 22v18" fill="none"/><rect x="80" y="38" width="40" height="20" rx="4" fill="{A}"/><circle cx="100" cy="122" r="66" fill="{R}"/>'
           f'<path d="M36 110q16-16 32 0t32 0 32 0 32 0" fill="none" stroke="{W}" stroke-width="10"/><path d="M40 140q15 12 30 0t30 0 30 0 30 0" fill="none" stroke="{A}" stroke-width="10"/>'
           f'<path d="M66 82q12-14 30-16" fill="none" stroke="{W}" stroke-width="7"/>',
 'gorro': f'<path d="M40 150C50 80 90 30 140 40c24 6 30 40 22 70-8-20-20-34-36-30-20 6-28 40-28 70Z" fill="{R}"/>'
          f'<rect x="24" y="142" width="152" height="36" rx="18" fill="{W}"/><circle cx="162" cy="118" r="20" fill="{W}"/>',
 'reno': f'<path d="M72 64C60 40 40 36 30 20M60 52 40 54M128 64c12-24 32-28 42-44m-30 32 20 2" fill="none"/>'
         f'<ellipse cx="100" cy="112" rx="50" ry="58" fill="{CAFE}"/><ellipse cx="54" cy="84" rx="16" ry="10" fill="{CAFE}" transform="rotate(-30 54 84)"/>'
         f'<ellipse cx="146" cy="84" rx="16" ry="10" fill="{CAFE}" transform="rotate(30 146 84)"/><ellipse cx="100" cy="142" rx="30" ry="22" fill="{CAFE2}"/>'
         f'{ojos(80, 120, 100)}<circle cx="100" cy="132" r="14" fill="{R}"/>{sonrisa(100, 154, 10)}',
 'galleta': f'<path d="M100 18a26 26 0 0 1 22 40h34a14 14 0 0 1 0 28h-26l16 70a15 15 0 0 1-28 8l-18-44-18 44a15 15 0 0 1-28-8l16-70H44a14 14 0 0 1 0-28h34a26 26 0 0 1 22-40Z" fill="{CAFE2}"/>'
            f'{ojos(91, 109, 40, 4)}<path d="M92 50q8 6 16 0" fill="none" stroke-width="5"/>'
            f'<circle cx="100" cy="84" r="5" fill="{R}" stroke="none"/><circle cx="100" cy="104" r="5" fill="{V}" stroke="none"/>'
            f'<path d="M48 66l8 6 8-6M136 66l8 6 8-6M62 156l8 6 8-6M122 156l8 6 8-6" fill="none" stroke="{W}" stroke-width="5"/>',
 'muneco-nieve': f'<circle cx="100" cy="138" r="50" fill="{W}"/><circle cx="100" cy="66" r="38" fill="{W}"/>'
                 f'{ojos(86, 114, 58, 5)}<path d="M100 68l34 8-34 6Z" fill="{NAR}" stroke-width="5"/>'
                 f'<path d="M64 96q36 14 72 0l4 14q-40 14-80 0Z" fill="{R}"/><path d="M118 104l6 30h14l-6-32" fill="{R}"/>'
                 f'<circle cx="100" cy="128" r="5" fill="{K}" stroke="none"/><circle cx="100" cy="150" r="5" fill="{K}" stroke="none"/>',
 'estrella': f'<path d="M100 16l24 52 56 6-42 38 12 56-50-28-50 28 12-56-42-38 56-6Z" fill="{A}"/>{ojos(86, 114, 104, 6)}{sonrisa(100, 122, 12)}'
             f'<circle cx="72" cy="120" r="7" fill="{M}" stroke="none" opacity=".5"/><circle cx="128" cy="120" r="7" fill="{M}" stroke="none" opacity=".5"/>',
 'vela': f'<rect x="72" y="70" width="56" height="104" rx="6" fill="{R}"/><path d="M100 62c-20-18-4-40 0-50 4 10 20 32 0 50Z" fill="{A}"/>'
         f'<path d="M100 62v8"/><path d="M60 178c-24-6-30-24-20-34 8 10 22 8 30 0 6 14 0 28-10 34Zm80 0c24-6 30-24 20-34-8 10-22 8-30 0-6 14 0 28 10 34Z" fill="{V}"/>'
         f'<circle cx="100" cy="176" r="10" fill="{R}"/><path d="M84 92v40" fill="none" stroke="{W}" stroke-width="6"/>',
 'calcetin': f'<path d="M66 54h70v66c0 36-22 64-60 64-24 0-40-14-40-30 0-18 14-26 30-36Z" fill="{R}"/><rect x="58" y="22" width="86" height="38" rx="8" fill="{W}"/>'
             f'<path d="M84 82h44M84 102h40" fill="none" stroke="{W}" stroke-width="7"/><circle cx="56" cy="150" r="14" fill="{V}" stroke-width="6"/>',
 'taza-cafe': f'<path d="M48 70h96v70a34 34 0 0 1-34 34H82a34 34 0 0 1-34-34Z" fill="{C}"/><path d="M144 88h12a20 20 0 0 1 0 40h-14" fill="none"/>'
              f'<path d="M80 22q-12 14 0 26t0 26M108 18q-12 14 0 26t0 26" fill="none" stroke-width="6"/><path d="M96 110c-10-12-28 2-10 18l10 8 10-8c18-16 0-30-10-18Z" fill="{W}" stroke-width="6"/>',
 'post-it': f'<path d="M40 34h124v96l-38 38H40Z" fill="{A}" transform="rotate(-6 100 100)"/><path d="M126 168v-38h38" fill="#E8CB00" transform="rotate(-6 100 100)"/>'
            f'<path d="M62 70h76M62 92h64M62 114h44" fill="none" stroke-width="6" transform="rotate(-6 100 100)"/>',
 'corchete': f'<rect x="26" y="130" width="150" height="34" rx="10" fill="{K}"/><path d="M34 128c0-30 10-46 40-48l96-6c10 0 12 16 2 20L60 128Z" fill="{C}"/>'
             f'<circle cx="52" cy="128" r="10" fill="{W}"/><path d="M120 150h30" stroke="{W}" stroke-width="6"/>',
 'planilla': f'<rect x="28" y="34" width="144" height="132" rx="8" fill="{W}"/><path d="M28 62h144" stroke-width="8"/><rect x="28" y="34" width="144" height="28" rx="8" fill="{V}"/>'
             f'<path d="M76 62v104M124 62v104M28 96h144M28 130h144" fill="none" stroke-width="4"/>'
             f'<rect x="84" y="138" width="10" height="22" fill="{M}" stroke-width="4"/><rect x="100" y="120" width="10" height="40" fill="{M}" stroke-width="4"/>',
 'ok-jefe': f'<path d="M86 84c4-26 6-50 22-54 12-2 14 12 10 30l-4 22h44c14 0 18 16 8 22 10 4 10 18 0 22 8 6 6 18-4 20 6 8 0 20-12 20H88Z" fill="{PIEL}"/>'
            f'<rect x="38" y="84" width="46" height="94" rx="6" fill="{C}"/><circle cx="60" cy="160" r="6" fill="{W}" stroke="none"/>',
 'reloj-horas-extra': f'<circle cx="52" cy="46" r="20" fill="{A}"/><circle cx="148" cy="46" r="20" fill="{A}"/><circle cx="100" cy="110" r="68" fill="{W}"/>'
                      f'<path d="M100 110V66M100 110l32 20" fill="none" stroke-width="10"/><circle cx="100" cy="110" r="8" fill="{M}"/>'
                      f'<path d="M58 172l-12 16m96-16 12 16" fill="none"/>',
 'trineo': f'<path d="M22 150h132c18 0 26-12 26-26" fill="none" stroke-width="10"/><path d="M52 150v-20m80 20v-20" fill="none"/>'
           f'<path d="M36 70h104c14 0 22 10 22 24v22c0 8-6 14-14 14H52c-10 0-16-6-16-16Z" fill="{R}"/><path d="M50 100h96" fill="none" stroke="{A}" stroke-width="8"/>',
 'duende': f'<path d="M50 96C60 40 110 10 160 30l-12 10c-30-6-56 20-60 56Z" fill="{V}"/><circle cx="160" cy="30" r="12" fill="{A}"/>'
           f'<path d="M48 108l-26-14 10 30Zm104 0 26-14-10 30Z" fill="{PIEL}"/><circle cx="100" cy="122" r="52" fill="{PIEL}"/>'
           f'<rect x="44" y="84" width="112" height="22" rx="11" fill="{R}"/>{ojos(82, 118, 124, 6)}{sonrisa(100, 146, 14)}'
           f'<circle cx="70" cy="144" r="7" fill="{M}" stroke="none" opacity=".45"/><circle cx="130" cy="144" r="7" fill="{M}" stroke="none" opacity=".45"/>',
 'dulce': f'<path d="M80 184V70a30 30 0 0 1 60 0v14" fill="none" stroke="{K}" stroke-width="40"/><path d="M80 184V70a30 30 0 0 1 60 0v14" fill="none" stroke="{W}" stroke-width="26"/>'
          f'<path d="M80 184V70a30 30 0 0 1 60 0v14" fill="none" stroke="{R}" stroke-width="26" stroke-linecap="butt" stroke-dasharray="14 16"/>',
 'oso': f'<circle cx="52" cy="58" r="26" fill="{CAFE}"/><circle cx="148" cy="58" r="26" fill="{CAFE}"/><circle cx="52" cy="58" r="10" fill="{CAFE2}" stroke="none"/>'
        f'<circle cx="148" cy="58" r="10" fill="{CAFE2}" stroke="none"/><circle cx="100" cy="112" r="68" fill="{CAFE}"/><ellipse cx="100" cy="138" rx="30" ry="24" fill="{CAFE2}"/>'
        f'{ojos(76, 124, 104, 7)}<ellipse cx="100" cy="128" rx="11" ry="8" fill="{K}" stroke="none"/>{sonrisa(100, 146, 10)}',
}

dest = Path(__file__).resolve().parent.parent / 'public' / 'stickers' / 'navidad'
dest.mkdir(parents=True, exist_ok=True)
for nombre, cuerpo in S.items():
    (dest / f'{nombre}.svg').write_text(svg(cuerpo), encoding='utf-8')
print(len(S), 'stickers en', dest)
