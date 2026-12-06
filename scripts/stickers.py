# Genera los stickers propios (SVG, viewBox 200×200, trazo de tinta). Licencia: propia (Donpliego).
# Uso: python scripts/stickers.py  → public/stickers/navidad/*.svg (set v1) y public/stickers/cumple-infantil/*.svg (estilo v4)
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

# ── Cumpleaños infantil · estilo v4 de Don Pliego: trazo parejo #1d1230, color plano de la paleta del Taller ──
T, MO, NA, VE, CE, RO, AM, CR, BL = '#1d1230', '#7A3FD1', '#FF7A1A', '#9BE000', '#3EC6E0', '#FF3D7F', '#FFE14D', '#FFF4D6', '#FFFFFF'
def svg4(cuerpo: str) -> str:
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><g stroke="{T}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round">{cuerpo}</g></svg>'
ojos4 = lambda x1, x2, y, r=6: f'<circle cx="{x1}" cy="{y}" r="{r}" fill="{T}" stroke="none"/><circle cx="{x2}" cy="{y}" r="{r}" fill="{T}" stroke="none"/>'
mejillas = lambda x1, x2, y: f'<circle cx="{x1}" cy="{y}" r="7" fill="{RO}" stroke="none"/><circle cx="{x2}" cy="{y}" r="7" fill="{RO}" stroke="none"/>'
destello = lambda x, y, c, r=12: f'<path d="M{x} {y-r}q2 {r-2} {r} {r}q{-r+2} 2 {-r} {r}q-2 {-r+2} {-r} {-r}q{r-2} -2 {r} {-r}Z" fill="{c}" stroke-width="4"/>'
STAR = 'M100 16l24 52 56 6-42 38 12 56-50-28-50 28 12-56-42-38 56-6Z'

C4 = {
 'torta': f'<ellipse cx="100" cy="178" rx="84" ry="12" fill="{CE}"/><rect x="28" y="112" width="144" height="64" rx="12" fill="{RO}"/>'
          f'<path d="M28 126q0-14 14-14h116q14 0 14 14v6q-12 14-24 0-12 14-24 0-12 14-24 0-12 14-24 0-12 14-24 0-12 14-24 0-12 14-24 0Z" fill="{BL}"/>'
          f'<rect x="52" y="74" width="96" height="42" rx="10" fill="{CR}"/><path d="M60 98h80" fill="none" stroke="{MO}" stroke-width="6" stroke-dasharray="2 14"/>'
          f'<rect x="66" y="40" width="12" height="34" rx="4" fill="{AM}"/><rect x="94" y="34" width="12" height="40" rx="4" fill="{CE}"/><rect x="122" y="40" width="12" height="34" rx="4" fill="{VE}"/>'
          f'<path d="M72 34c-8-8-2-18 0-24 2 6 8 16 0 24Z M100 28c-8-8-2-18 0-24 2 6 8 16 0 24Z M128 34c-8-8-2-18 0-24 2 6 8 16 0 24Z" fill="{NA}" stroke-width="5"/>',
 'globo': f'<path d="M100 150q-14 18 4 30t-6 18" fill="none" stroke-width="5"/><ellipse cx="100" cy="80" rx="56" ry="66" fill="{RO}"/>'
          f'<path d="M100 146l-10 12h20Z" fill="{RO}" stroke-width="6"/><path d="M70 48q10-14 26-16" fill="none" stroke="{BL}" stroke-width="9"/><circle cx="64" cy="66" r="5" fill="{BL}" stroke="none"/>',
 'gorro-fiesta': f'<path d="M100 22L152 168Q100 186 48 168Z" fill="{MO}"/>'
                 f'<circle cx="92" cy="74" r="9" fill="{AM}" stroke-width="5"/><circle cx="114" cy="110" r="9" fill="{VE}" stroke-width="5"/><circle cx="80" cy="132" r="9" fill="{AM}" stroke-width="5"/>'
                 f'<circle cx="124" cy="150" r="8" fill="{CE}" stroke-width="5"/><circle cx="98" cy="160" r="7" fill="{RO}" stroke-width="5"/>'
                 f'<path d="M40 170q60 24 120 0" fill="none" stroke="{T}" stroke-width="20"/><path d="M40 170q60 24 120 0" fill="none" stroke="{NA}" stroke-width="10"/>'
                 f'<circle cx="100" cy="20" r="16" fill="{NA}"/><path d="M86 8l-6-6M114 8l6-6M100 2v-4" fill="none" stroke-width="5"/>',
 'regalo-cumple': f'<rect x="38" y="90" width="124" height="92" rx="8" fill="{CE}"/><rect x="28" y="64" width="144" height="32" rx="8" fill="{CE}"/>'
                  f'<rect x="88" y="64" width="24" height="118" fill="{RO}"/><path d="M100 64c-34-42-66-16-46 0 10 8 46 0 46 0Zm0 0c34-42 66-16 46 0-10 8-46 0-46 0Z" fill="{RO}"/>'
                  f'<circle cx="60" cy="130" r="7" fill="{AM}" stroke-width="4"/><circle cx="140" cy="150" r="7" fill="{AM}" stroke-width="4"/><circle cx="138" cy="116" r="5" fill="{BL}" stroke-width="4"/><circle cx="62" cy="162" r="5" fill="{BL}" stroke-width="4"/>',
 'dinosaurio-bebe': f'<path d="M52 136Q14 140 18 112Q30 124 60 116Z" fill="{VE}"/>'
                    f'<rect x="64" y="150" width="26" height="34" rx="12" fill="{VE}"/><rect x="112" y="150" width="26" height="34" rx="12" fill="{VE}"/>'
                    f'<ellipse cx="100" cy="128" rx="54" ry="44" fill="{VE}"/><ellipse cx="104" cy="138" rx="30" ry="26" fill="{CR}"/>'
                    f'<circle cx="132" cy="74" r="40" fill="{VE}"/>'
                    f'<circle cx="62" cy="112" r="8" fill="{CE}" stroke-width="4"/><circle cx="78" cy="96" r="6" fill="{CE}" stroke-width="4"/><circle cx="114" cy="48" r="6" fill="{AM}" stroke-width="4"/><circle cx="150" cy="44" r="5" fill="{AM}" stroke-width="4"/>'
                    f'{ojos4(122, 148, 70, 6)}<circle cx="124" cy="68" r="2" fill="{BL}" stroke="none"/><circle cx="150" cy="68" r="2" fill="{BL}" stroke="none"/>'
                    f'<path d="M126 90q10 8 20 0" fill="none" stroke-width="5"/>{mejillas(112, 160, 86)}'
                    f'<path d="M140 128q12-6 14-18" fill="none" stroke-width="7"/>',
 'cohete': f'<g transform="rotate(35 100 100)"><path d="M86 150q14 40 14 44q0-4 14-44Z" fill="{NA}"/><path d="M92 150q8 24 8 26q0-2 8-26Z" fill="{AM}" stroke-width="5"/>'
           f'<path d="M70 120L46 156L74 148Z M130 120L154 156L126 148Z" fill="{RO}"/>'
           f'<path d="M100 8Q140 44 134 112L128 152H72L66 112Q60 44 100 8Z" fill="{BL}"/><path d="M100 8Q122 26 128 50H72Q78 26 100 8Z" fill="{RO}"/>'
           f'<circle cx="100" cy="90" r="18" fill="{CE}"/><path d="M92 84q4-6 10-6" fill="none" stroke="{BL}" stroke-width="5"/></g>'
           f'{destello(34, 40, AM)}{destello(168, 168, AM, 10)}',
 'unicornio': f'<path d="M62 70L54 30L86 54Z M138 70L146 30L114 54Z" fill="{BL}"/>'
              f'<path d="M58 70q-30 10-22 46q-16 20 4 40q22-4 26-30Z" fill="{MO}"/><path d="M60 84q-18 8-14 30q8 10 18 4Z" fill="{RO}" stroke-width="6"/>'
              f'<ellipse cx="100" cy="106" rx="50" ry="56" fill="{BL}"/><ellipse cx="100" cy="146" rx="38" ry="26" fill="{CR}"/>'
              f'<path d="M100 8L86 58H114Z" fill="{AM}"/><path d="M90 44l18-6M93 30l12-4" fill="none" stroke-width="4"/>'
              f'<path d="M66 54q20-20 46-10q-14 6-14 18q-16-10-32-8Z" fill="{RO}"/>'
              f'<path d="M72 106q8-10 16 0M112 106q8-10 16 0" fill="none" stroke-width="6"/>{mejillas(70, 130, 124)}'
              f'<circle cx="88" cy="146" r="4" fill="{T}" stroke="none"/><circle cx="112" cy="146" r="4" fill="{T}" stroke="none"/><path d="M90 160q10 6 20 0" fill="none" stroke-width="5"/>',
 'pelota': f'<circle cx="100" cy="100" r="74" fill="{BL}"/><path d="M100 26Q24 100 100 174Q62 100 100 26Z" fill="{RO}" stroke-width="6"/>'
           f'<path d="M100 26Q176 100 100 174Q138 100 100 26Z" fill="{CE}" stroke-width="6"/><path d="M100 26Q84 100 100 174Q116 100 100 26Z" fill="{AM}" stroke-width="6"/>'
           f'<circle cx="100" cy="100" r="74" fill="none"/><circle cx="100" cy="30" r="10" fill="{NA}" stroke-width="5"/><path d="M48 70q8-18 24-26" fill="none" stroke="{BL}" stroke-width="7"/>',
 'serpentina': ''.join(f'<path d="{d}" fill="none" stroke="{T}" stroke-width="22"/><path d="{d}" fill="none" stroke="{c}" stroke-width="10"/>' for d, c in [
                    ('M24 40q30-20 40 6t36 4q22-18 30 8t40 6', MO), ('M20 100q26-24 44 0t44 0q20-22 40 2t36-6', NA), ('M30 160q24-28 44-4t40-2q20-24 38 0t30 0', VE)])
               + f'<circle cx="170" cy="44" r="7" fill="{AM}" stroke-width="4"/><circle cx="36" cy="130" r="6" fill="{RO}" stroke-width="4"/><circle cx="160" cy="130" r="6" fill="{CE}" stroke-width="4"/>',
 'numero-estrella': f'<path d="{STAR}" fill="{AM}"/>'
                    f'{ojos4(86, 114, 104, 6)}<path d="M86 122q14 14 28 0" fill="{T}" stroke-width="5"/>{mejillas(72, 128, 118)}'
                    f'{destello(30, 30, CE)}{destello(172, 34, RO, 10)}{destello(176, 168, VE, 10)}{destello(24, 168, MO, 9)}',
}
dest4 = Path(__file__).resolve().parent.parent / 'public' / 'stickers' / 'cumple-infantil'
dest4.mkdir(parents=True, exist_ok=True)
for nombre, cuerpo in C4.items():
    (dest4 / f'{nombre}.svg').write_text(svg4(cuerpo), encoding='utf-8')
print(len(C4), 'stickers en', dest4)

dest = Path(__file__).resolve().parent.parent / 'public' / 'stickers' / 'navidad'
dest.mkdir(parents=True, exist_ok=True)
for nombre, cuerpo in S.items():
    (dest / f'{nombre}.svg').write_text(svg(cuerpo), encoding='utf-8')
print(len(S), 'stickers en', dest)
