"""Generates the public site's game icons: public/icons/<slug>.svg.

Each icon is one bold symbol on a gradient tile, in an outlined sticker style. Icons are
full-bleed squares; the page rounds the corners in CSS.

Add a game: add an ICONS['<slug>'] entry (background gradient + symbol SVG on a 100x100 canvas),
then run from the repo root:
    python3 scripts/game-icons.py [contact-sheet.svg]
The optional contact sheet shows every icon in a grid for review."""
import math, os, sys

OUT = 'public/icons'
SHEET = sys.argv[1] if len(sys.argv) > 1 else None
OL = '#22183a'  # outline colour
SW = 3           # outline width
S = f'stroke="{OL}" stroke-width="{SW}" stroke-linejoin="round" stroke-linecap="round"'

def hexpts(cx, cy, r, pointy=True):
    pts = []
    for i in range(6):
        a = math.radians(60 * i + (-90 if pointy else 0))
        pts.append(f'{cx + r * math.cos(a):.1f},{cy + r * math.sin(a):.1f}')
    return ' '.join(pts)

def face(cx, cy, sp=7, r=2.6, smile=5):
    return (f'<circle cx="{cx - sp}" cy="{cy}" r="{r}" fill="{OL}"/>'
            f'<circle cx="{cx + sp}" cy="{cy}" r="{r}" fill="{OL}"/>'
            f'<path d="M{cx - smile} {cy + 5} Q{cx} {cy + 5 + smile} {cx + smile} {cy + 5}" fill="none" stroke="{OL}" stroke-width="2.4" stroke-linecap="round"/>')

def sparkle(x, y, r, c='#fff'):
    return (f'<path d="M{x} {y - r} Q{x} {y} {x + r} {y} Q{x} {y} {x} {y + r} Q{x} {y} {x - r} {y} Q{x} {y} {x} {y - r}Z" fill="{c}"/>')

def bubbles(*pts):
    return ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="#fff" stroke-width="2" opacity=".75"/>' for x, y, r in pts)

ICONS = {}

ICONS['dungeonswipe'] = (('#7b5cf0', '#3a2a8c'), f'''
<rect x="20" y="20" width="60" height="60" rx="12" fill="#f4e7c8" {S}/>
<path d="M40 22 V78 M60 22 V78 M22 40 H78 M22 60 H78" stroke="#e2cf9f" stroke-width="2.5"/>
<g transform="rotate(-45 50 52)">
  <path d="M45.5 18 L50 9 L54.5 18 V60 H45.5Z" fill="#e3ebf5" {S}/>
  <rect x="36" y="58" width="28" height="7" rx="3" fill="#f0b429" {S}/>
  <rect x="46.5" y="65" width="7" height="13" fill="#8a4b2a" {S}/>
  <circle cx="50" cy="82" r="4.5" fill="#f0b429" {S}/>
</g>''')

ICONS['hexheist'] = (('#14b8b0', '#07595e'), f'''
<polygon points="{hexpts(50, 52, 32)}" fill="#ffc93c" {S}/>
<polygon points="{hexpts(50, 52, 22)}" fill="#ffdb70"/>
<path d="M24 46 Q50 37 76 46 Q78 60 64 60 Q56 60 50 54 Q44 60 36 60 Q22 60 24 46Z" fill="{OL}"/>
<ellipse cx="38" cy="50" rx="6" ry="4" fill="#ffdb70"/>
<ellipse cx="62" cy="50" rx="6" ry="4" fill="#ffdb70"/>''')

ICONS['fishapocalypse'] = (('#33aaff', '#0b4f9c'), f'''
{bubbles((76, 22, 4), (84, 32, 2.5), (70, 30, 2))}
<line x1="30" y1="4" x2="30" y2="40" stroke="#e8eef5" stroke-width="3"/>
<path d="M30 40 V47 A6 6 0 0 1 18 47 V43" fill="none" stroke="#e8eef5" stroke-width="4" stroke-linecap="round"/>
<path d="M66 60 L86 46 L84 60 L86 74Z" fill="#ff7a2f" {S}/>
<ellipse cx="48" cy="60" rx="24" ry="16" fill="#ff8a3d" {S}/>
<path d="M50 46 Q58 60 50 74" fill="none" stroke="#e2621c" stroke-width="3"/>
<circle cx="36" cy="56" r="5" fill="#fff" {S}/>
<circle cx="35" cy="56" r="2.2" fill="{OL}"/>
<path d="M24 64 L30 62" stroke="{OL}" stroke-width="2.5" stroke-linecap="round"/>''')

ICONS['grimatch'] = (('#4a2b6e', '#120a1f'), f'''
<circle cx="50" cy="52" r="34" fill="#ffcf5a" opacity=".18"/>
<circle cx="50" cy="52" r="24" fill="#ffcf5a" opacity=".22"/>
<circle cx="50" cy="16" r="6" fill="none" stroke="#c9a14a" stroke-width="3.5"/>
<path d="M38 30 L42 22 H58 L62 30Z" fill="#c9a14a" {S}/>
<rect x="35" y="30" width="30" height="34" rx="5" fill="#ffd86b" {S}/>
<path d="M50 60 Q41 52 47 43 Q48 49 51 50 Q50 42 55 37 Q61 50 50 60Z" fill="#ff8c2b"/>
<line x1="50" y1="30" x2="50" y2="64" stroke="#c9a14a" stroke-width="2.5"/>
<rect x="32" y="64" width="36" height="8" rx="3" fill="#c9a14a" {S}/>''')

ICONS['lockhunt'] = (('#f0566e', '#8f1d3a'), f'''
<path d="M35 48 V36 A15 15 0 0 1 65 36 V48" fill="none" stroke="{OL}" stroke-width="13" stroke-linecap="round"/>
<path d="M35 48 V36 A15 15 0 0 1 65 36 V48" fill="none" stroke="#f6d365" stroke-width="7" stroke-linecap="round"/>
<rect x="26" y="44" width="48" height="38" rx="8" fill="#f6c43a" {S}/>
<rect x="30" y="48" width="40" height="6" rx="3" fill="#ffe08a"/>
<circle cx="50" cy="62" r="5.5" fill="{OL}"/>
<rect x="47.5" y="63" width="5" height="11" rx="2" fill="{OL}"/>
{sparkle(80, 24, 7)}{sparkle(20, 30, 4)}''')

ICONS['dungeondash'] = (('#6b7890', '#232835'), f'''
<path d="M24 86 V46 A26 26 0 0 1 76 46 V86Z" fill="#9aa3b5" {S}/>
<path d="M32 86 V48 A18 18 0 0 1 68 48 V86Z" fill="#141720" {S}/>
<path d="M24 58 H32 M68 58 H76 M24 72 H32 M68 72 H76 M36 26 L40 32 M64 26 L60 32" stroke="{OL}" stroke-width="2"/>
<polyline points="38,52 50,64 38,76" fill="none" stroke="#ffd23f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
<polyline points="52,52 64,64 52,76" fill="none" stroke="#ffd23f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>''')

ICONS['polehop'] = (('#8fdcff', '#3d9be9'), f'''
<path d="M0 80 Q12 74 25 80 T50 80 T75 80 T100 80 V100 H0Z" fill="#1f6fd1"/>
<rect x="18" y="54" width="10" height="40" rx="2" fill="#a86b3c" {S}/>
<rect x="72" y="42" width="10" height="52" rx="2" fill="#a86b3c" {S}/>
<path d="M24 50 Q46 4 77 38" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="1 6" stroke-linecap="round"/>
<circle cx="64" cy="20" r="5" fill="#ffd23f" {S}/>
<circle cx="44" cy="22" r="10" fill="#ff5d73" {S}/>
{face(44, 20, 4, 1.8, 3)}''')

ICONS['bombbreaker'] = (('#ffa94d', '#d9480f'), f'''
<rect x="10" y="10" width="20" height="10" rx="2" fill="#ffd8a8" {S}/>
<rect x="32" y="10" width="20" height="10" rx="2" fill="#ffd8a8" {S}/>
<rect x="21" y="22" width="20" height="10" rx="2" fill="#ffc078" {S}/>
<g transform="rotate(40 60 34)"><rect x="54" y="28" width="12" height="12" rx="2" fill="#5c5f73" {S}/></g>
<circle cx="46" cy="60" r="26" fill="#2b2d42" {S}/>
<ellipse cx="37" cy="50" rx="7" ry="5" fill="#fff" opacity=".3"/>
<path d="M66 30 Q72 18 82 22" fill="none" stroke="#c79a5b" stroke-width="3.5" stroke-linecap="round"/>
{sparkle(84, 20, 9, '#ffe066')}''')

ICONS['castleflick'] = (('#74d05a', '#2f7d32'), f'''
<path d="M56 20 Q74 10 90 22" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>
<path d="M62 30 Q76 24 88 32" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/>
<line x1="50" y1="12" x2="50" y2="34" stroke="{OL}" stroke-width="3"/>
<path d="M50 12 L64 17 L50 22Z" fill="#ff5d5d" {S}/>
<path d="M18 86 V38 H24 V44 H30 V38 H36 V50 H64 V38 H70 V44 H76 V38 H82 V86Z" fill="#ece6d4" {S}/>
<path d="M36 50 V34 H42 V40 H47 V34 H53 V40 H58 V34 H64 V50" fill="#ece6d4" {S}/>
<path d="M42 86 V70 A8 8 0 0 1 58 70 V86Z" fill="#7a4b2a" {S}/>
<rect x="24" y="58" width="6" height="9" rx="3" fill="{OL}"/>
<rect x="70" y="58" width="6" height="9" rx="3" fill="{OL}"/>''')

ICONS['opusmagnumlite'] = (('#3e63dd', '#1a2766'), f'''
<polygon points="{hexpts(50, 50, 34)}" fill="#25305e" {S}/>
<ellipse cx="50" cy="50" rx="28" ry="10" fill="none" stroke="#ffb86b" stroke-width="3" transform="rotate(30 50 50)"/>
<ellipse cx="50" cy="50" rx="28" ry="10" fill="none" stroke="#ffb86b" stroke-width="3" transform="rotate(-30 50 50)"/>
<ellipse cx="50" cy="50" rx="28" ry="10" fill="none" stroke="#ffb86b" stroke-width="3" transform="rotate(90 50 50)"/>
<circle cx="50" cy="50" r="9" fill="#ff6b6b" {S}/>
<circle cx="74" cy="64" r="4.5" fill="#7ee0ff" {S}/>
<circle cx="26" cy="36" r="4.5" fill="#7ee0ff" {S}/>
<circle cx="50" cy="22" r="4.5" fill="#7ee0ff" {S}/>''')

ICONS['sarisaristack'] = (('#ffd166', '#f08a24'), f'''
<rect x="20" y="34" width="60" height="52" rx="3" fill="#9a6440" {S}/>
<rect x="25" y="38" width="50" height="44" fill="#6e4329"/>
<line x1="25" y1="60" x2="75" y2="60" stroke="#c48b5c" stroke-width="4"/>
<rect x="28" y="46" width="9" height="13" rx="2" fill="#4cc9f0"/><rect x="39" y="46" width="9" height="13" rx="2" fill="#4cc9f0"/><rect x="50" y="46" width="9" height="13" rx="2" fill="#4cc9f0"/>
<rect x="62" y="44" width="10" height="15" rx="3" fill="#ff6b6b"/>
<rect x="28" y="67" width="12" height="14" rx="2" fill="#ffe066"/><rect x="43" y="67" width="12" height="14" rx="2" fill="#ffe066"/>
<rect x="60" y="66" width="12" height="15" rx="2" fill="#80ed99"/>
<path d="M14 20 H86 V32 Q81 40 76 32 Q71 40 66 32 Q61 40 56 32 Q51 40 46 32 Q41 40 36 32 Q31 40 26 32 Q21 40 14 32Z" fill="#fff" {S}/>
<path d="M26 20 V32 Q21 40 14 32 V20Z M46 20 V32 Q41 40 36 32 V20Z M66 20 V32 Q61 40 56 32 V20Z M86 20 V32 Q81 40 76 32 V20Z" fill="#e63946"/>
<path d="M14 20 H86 V32 Q81 40 76 32 Q71 40 66 32 Q61 40 56 32 Q51 40 46 32 Q41 40 36 32 Q31 40 26 32 Q21 40 14 32Z" fill="none" {S}/>''')

pegs = ''.join(f'<circle cx="{x}" cy="{y}" r="3" fill="#fff" opacity=".85"/>'
               for row, y in enumerate((16, 28, 40))
               for x in range(18 + (row % 2) * 11, 90, 22))
ICONS['pachinkobastion'] = (('#5a4fcf', '#22195e'), f'''
{pegs}
<path d="M44 10 Q50 24 40 34 Q32 44 46 50" fill="none" stroke="#ffd23f" stroke-width="2" stroke-dasharray="1 5" stroke-linecap="round"/>
<circle cx="47" cy="52" r="7" fill="#ffd23f" {S}/>
<path d="M12 90 V66 H22 V72 H32 V66 H42 V72 H58 V66 H68 V72 H78 V66 H88 V90Z" fill="#b9b3cf" {S}/>
<path d="M12 80 H88 M30 72 V80 M50 80 V90 M70 72 V80" stroke="{OL}" stroke-width="2"/>''')

ICONS['fliphappens'] = (('#ff6fb5', '#a5168f'), f'''
<path d="M28 26 Q50 6 72 24" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
<path d="M66 14 L76 26 L62 28Z" fill="#fff"/>
<rect x="16" y="36" width="32" height="44" rx="7" fill="#ffd23f" {S}/>
{sparkle(32, 58, 10, '#ff8c42')}
<path d="M54 36 L84 40 V78 L54 82Z" fill="#4cc9f0" {S}/>
<ellipse cx="69" cy="59" rx="7" ry="9" fill="#fff"/>''')

ICONS['mutiny'] = (('#3fe091', '#127a4d'), f'''
<path d="M36 22 H64 M40 40 H60 M40 60 H60 M36 78 H64" stroke="#fff" stroke-width="3.5" opacity=".7"/>
<path d="M34 12 C34 32 66 32 66 50 C66 68 34 68 34 88" fill="none" stroke="{OL}" stroke-width="10" stroke-linecap="round"/>
<path d="M34 12 C34 32 66 32 66 50 C66 68 34 68 34 88" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
<path d="M66 12 C66 32 34 32 34 50 C34 68 66 68 66 88" fill="none" stroke="{OL}" stroke-width="10" stroke-linecap="round"/>
<path d="M66 12 C66 32 34 32 34 50 C34 68 66 68 66 88" fill="none" stroke="#ffe066" stroke-width="5" stroke-linecap="round"/>''')

ICONS['tidepop'] = (('#3ad6cf', '#0b6f9e'), f'''
{bubbles((76, 18, 5), (86, 30, 3), (22, 20, 3.5))}
<path d="M16 64 Q50 70 84 64 Q80 84 50 86 Q20 84 16 64Z" fill="#ff9e8a" {S}/>
<path d="M18 60 Q22 24 50 22 Q78 24 82 60 Q50 68 18 60Z" fill="#ffb4a2" {S}/>
<path d="M50 24 V64 M34 28 L38 63 M66 28 L62 63 M23 40 L28 61 M77 40 L72 61" stroke="#e8806e" stroke-width="2.5"/>
<circle cx="50" cy="66" r="9" fill="#fff" {S}/>
<circle cx="47" cy="63" r="2.5" fill="#dff6ff"/>''')

petals = ''.join(f'<circle cx="{50 + 11 * math.cos(math.radians(a - 90)):.1f}" cy="{46 + 11 * math.sin(math.radians(a - 90)):.1f}" r="9" fill="#ff7eb6" {S}/>' for a in range(0, 360, 72))
ICONS['petalpatch'] = (('#b4e66f', '#4f9e2a'), f'''
<polygon points="{hexpts(50, 58, 30, pointy=False)}" fill="#8b5e3c" {S}/>
<polygon points="{hexpts(50, 58, 22, pointy=False)}" fill="#a3734d"/>
<path d="M50 56 V74" stroke="#2d6a4f" stroke-width="4"/>
<path d="M50 70 Q60 62 66 68 Q58 76 50 70Z" fill="#52b788" {S}/>
{petals}
<circle cx="50" cy="46" r="7" fill="#ffd23f" {S}/>''')

ICONS['jellyjam'] = (('#ffb3c6', '#e2588f'), f'''
<path d="M8 84 Q6 44 38 38 Q70 44 68 84 Q38 92 8 84Z" fill="#7bdff2" {S}/>
<ellipse cx="23" cy="52" rx="6" ry="4" fill="#fff" opacity=".7" transform="rotate(-35 23 52)"/>
{face(38, 62, 9, 3.4, 6)}
<circle cx="25" cy="70" r="3.4" fill="#ff8fab" opacity=".7"/><circle cx="51" cy="70" r="3.4" fill="#ff8fab" opacity=".7"/>
<path d="M38 38 Q36 26 44 22" fill="none" stroke="{OL}" stroke-width="3" stroke-linecap="round"/>
<circle cx="45" cy="21" r="4" fill="#7bdff2" {S}/>
<path d="M66 86 Q64 60 79 58 Q94 60 92 86 Q79 90 66 86Z" fill="#ffd166" {S}/>
{face(79, 70, 5, 2.2, 3)}
{sparkle(80, 26, 6)}''')

ICONS['snugglebox-nook'] = (('#ffd6a5', '#f08c4a'), f'''
<circle cx="35" cy="30" r="7" fill="#a47148" {S}/><circle cx="65" cy="30" r="7" fill="#a47148" {S}/>
<circle cx="35" cy="30" r="3" fill="#e0b48a"/><circle cx="65" cy="30" r="3" fill="#e0b48a"/>
<circle cx="50" cy="46" r="20" fill="#a47148" {S}/>
<ellipse cx="50" cy="52" rx="8" ry="6" fill="#e0b48a"/>
<circle cx="43" cy="43" r="2.6" fill="{OL}"/><circle cx="57" cy="43" r="2.6" fill="{OL}"/>
<circle cx="50" cy="50" r="2.4" fill="{OL}"/>
<path d="M14 52 L26 60 H74 L86 52 L82 64 H18Z" fill="#e3a46c" {S}/>
<rect x="20" y="60" width="60" height="28" rx="3" fill="#d18b55" {S}/>
<path d="M44 60 V70 H56 V60" fill="#f6d6a8" {S}/>''')

ICONS['puddlepatch-rooms'] = (('#bde0fe', '#5f8fd0'), f'''
<rect x="58" y="12" width="24" height="18" rx="2" fill="#fff" {S}/>
<path d="M62 27 L68 19 L72 24 L75 21 L79 27Z" fill="#80ed99"/>
<path d="M16 60 Q12 46 20 40 Q22 50 18 60Z M18 60 Q24 44 32 44 Q26 54 22 60Z" fill="#52b788" {S}/>
<path d="M12 60 H28 L26 76 H14Z" fill="#f4a261" {S}/>
<rect x="34" y="30" width="44" height="34" rx="11" fill="#ff8fab" {S}/>
<rect x="28" y="50" width="12" height="28" rx="6" fill="#ff7096" {S}/>
<rect x="72" y="50" width="12" height="28" rx="6" fill="#ff7096" {S}/>
<rect x="38" y="58" width="36" height="14" rx="5" fill="#ffb3c6" {S}/>
<path d="M34 78 V86 M78 78 V86" stroke="{OL}" stroke-width="4" stroke-linecap="round"/>''')

seeds = ''.join(f'<ellipse cx="{x}" cy="{y}" rx="1.4" ry="2.2" fill="#ffe8a3"/>' for x, y in ((36, 50), (64, 50), (42, 70), (58, 70), (50, 78), (30, 60), (70, 60)))
ICONS['petalpatch-pals'] = (('#fff3b0', '#f6c445'), f'''
<path d="M50 86 Q20 66 24 44 Q50 30 76 44 Q80 66 50 86Z" fill="#ff5d73" {S}/>
{seeds}
<path d="M50 34 L40 22 L48 26 L50 16 L52 26 L60 22Z" fill="#52b788" {S}/>
<path d="M32 38 Q40 30 50 34 Q60 30 68 38 Q58 42 50 38 Q42 42 32 38Z" fill="#40916c" {S}/>
{face(50, 56, 8, 3, 5)}''')

checker = ''.join(f'<rect x="{x}" y="{y}" width="12.5" height="12.5" fill="#fff" opacity=".35"/>'
                  for y in range(60, 100, 25) for x in range(0, 100, 25)) + ''.join(
    f'<rect x="{x}" y="{y}" width="12.5" height="12.5" fill="#fff" opacity=".35"/>'
    for y in range(72, 100, 25) for x in range(12, 100, 25))
ICONS['pebblepair-picnic'] = (('#ff8c8c', '#d94848'), f'''
<rect x="0" y="60" width="100" height="40" fill="#fff" opacity=".18"/>
{checker.replace('y="60"', 'y="60.5"')}
<path d="M50 28 C46 20 34 24 40 32 L50 40 L60 32 C66 24 54 20 50 28Z" fill="#fff" {S}/>
<ellipse cx="34" cy="62" rx="18" ry="15" fill="#d5dde4" {S}/>
<ellipse cx="66" cy="60" rx="17" ry="14" fill="#efdcb2" {S}/>
{face(34, 60, 6, 2.4, 4)}{face(66, 58, 6, 2.4, 4)}''')

ICONS['doodlewing-trails'] = (('#c3f5ea', '#4fbfae'), f'''
<path d="M14 82 C24 46 46 92 58 54" fill="none" stroke="{OL}" stroke-width="10" stroke-linecap="round"/>
<path d="M14 82 C24 46 46 92 58 54" fill="none" stroke="#ff6b6b" stroke-width="6" stroke-linecap="round" stroke-dasharray="7 4"/>
<path d="M58 54 L72 30" stroke="{OL}" stroke-width="10" stroke-linecap="round"/>
<path d="M58 54 L72 30" stroke="#3a86ff" stroke-width="6" stroke-linecap="round"/>
<path d="M66 22 L86 14 L80 36Z" fill="#3a86ff" {S}/>
<path d="M56 50 Q44 42 48 34 Q56 40 60 46Z" fill="#fff" {S}/>
<path d="M60 56 Q66 66 74 62 Q68 56 62 52Z" fill="#fff" {S}/>''')

ICONS['bubblebud-bay'] = (('#9ad8ff', '#2a7de1'), f'''
{bubbles((20, 22, 4), (80, 18, 5), (86, 32, 2.5))}
<path d="M42 76 L50 88 L58 76Z" fill="#ffb3c6" {S}/>
<path d="M18 70 Q14 28 50 22 Q86 28 82 70 Q66 80 50 76 Q34 80 18 70Z" fill="#ffd6e0" {S}/>
<path d="M50 24 V76 M33 27 Q32 50 34 77 M67 27 Q68 50 66 77 M21 44 Q22 60 22 72 M79 44 Q78 60 78 72" fill="none" stroke="#f4a4b8" stroke-width="2.5"/>
{face(50, 50, 9, 3, 5)}''')

ICONS['wispwell-potions'] = (('#cdb4ff', '#7550d6'), f'''
{sparkle(20, 24, 6)}{sparkle(82, 30, 4)}
<rect x="42" y="10" width="16" height="9" rx="3" fill="#b08968" {S}/>
<rect x="44" y="18" width="12" height="16" fill="#eef6ff" {S}/>
<circle cx="50" cy="60" r="26" fill="#eef6ff" {S}/>
<path d="M25.5 64 Q38 56 50 64 Q62 72 74.5 64 A25 25 0 0 1 25.5 64Z" fill="#ff9bd2"/>
<circle cx="50" cy="60" r="26" fill="none" {S}/>
<ellipse cx="38" cy="50" rx="5" ry="8" fill="#fff" opacity=".8" transform="rotate(20 38 50)"/>
{face(52, 58, 7, 2.6, 4)}''')

def tile(x, y, c, angle=0):
    return (f'<g transform="rotate({angle} {x + 12} {y + 14})"><rect x="{x}" y="{y}" width="24" height="28" rx="6" fill="{c}" {S}/>'
            f'{face(x + 12, y + 12, 5, 2, 3)}</g>')
ICONS['tilehaven-trails'] = (('#ffe5ec', '#ff9fb5'), f'''
<path d="M10 78 H90" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>
{tile(10, 46, '#7bdff2', -8)}{tile(38, 34, '#ffd166')}{tile(66, 46, '#b8f2a6', 8)}
{sparkle(50, 22, 6)}''')

ICONS['prism-foundry'] = (('#a9c8ff', '#5272e0'), f'''
<rect x="18" y="22" width="22" height="22" rx="5" fill="#ffadad" {S}/>
<rect x="40" y="22" width="22" height="22" rx="5" fill="#ffd6a5" {S}/>
<rect x="18" y="44" width="22" height="22" rx="5" fill="#caffbf" {S}/>
<rect x="40" y="44" width="22" height="22" rx="5" fill="#9bf6ff" {S}/>
<rect x="62" y="44" width="22" height="22" rx="5" fill="#bdb2ff" {S}/>
<rect x="40" y="66" width="22" height="16" rx="5" fill="#ffc6ff" {S}/>
{face(51, 52, 5, 2.2, 3.5)}''')

ICONS['critter-defense'] = (('#a3e65f', '#3a922b'), f'''
<path d="M50 14 L80 26 V50 Q80 74 50 88 Q20 74 20 50 V26Z" fill="#4361ee" {S}/>
<path d="M50 22 L72 31 V50 Q72 68 50 79Z" fill="#5a78f5"/>
<circle cx="37" cy="38" r="7" fill="#f4a261" {S}/><circle cx="63" cy="38" r="7" fill="#f4a261" {S}/>
<circle cx="50" cy="54" r="17" fill="#f4a261" {S}/>
<ellipse cx="50" cy="60" rx="9" ry="6" fill="#fde2c4"/>
{face(50, 50, 7, 2.6, 3)}''')

ICONS['supermarket-tycoon'] = (('#ff7676', '#c22a2a'), f'''
<circle cx="44" cy="34" r="7" fill="#80ed99" {S}/>
<rect x="52" y="24" width="14" height="16" rx="2" fill="#ffd166" {S}/>
<rect x="34" y="28" width="9" height="12" rx="2" fill="#4cc9f0" {S}/>
<path d="M14 24 H24 L34 66 H74" fill="none" stroke="{OL}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M14 24 H24 L34 66 H74" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M26 38 H84 L76 60 H32Z" fill="#fff" {S}/>
<path d="M44 38 L46 60 M58 38 V60 M72 38 L68 60 M30 49 H80" stroke="#f1a1a1" stroke-width="2"/>
<circle cx="40" cy="78" r="6" fill="{OL}"/><circle cx="68" cy="78" r="6" fill="{OL}"/>
<circle cx="40" cy="78" r="2" fill="#fff"/><circle cx="68" cy="78" r="2" fill="#fff"/>''')

def log(x, y):
    return (f'<circle cx="{x}" cy="{y}" r="10" fill="#c68b59" {S}/><circle cx="{x}" cy="{y}" r="6" fill="none" stroke="#9c6236" stroke-width="2"/>'
            f'<circle cx="{x}" cy="{y}" r="2" fill="#9c6236"/>')
ICONS['lumber-city'] = (('#d6ecff', '#7aa9d6'), f'''
<circle cx="20" cy="18" r="2" fill="#fff"/><circle cx="34" cy="10" r="1.6" fill="#fff"/><circle cx="84" cy="16" r="2" fill="#fff"/>
<rect x="0" y="84" width="100" height="16" fill="#fff"/>
<rect x="62" y="70" width="8" height="16" fill="#7a4b2a" {S}/>
<path d="M66 12 L86 42 H76 L90 62 H78 L92 76 H40 L54 62 H42 L56 42 H46Z" fill="#2d6a4f" {S}/>
<path d="M66 12 L74 24 Q66 28 58 24Z M56 42 H76 L72 46 Q66 50 60 46Z" fill="#fff"/>
{log(24, 78)}{log(44, 78)}{log(34, 62)}''')

ICONS['slime-tower'] = (('#ffd166', '#ef476f'), f'''
<rect x="12" y="76" width="42" height="9" rx="3" fill="#fff" {S}/>
<rect x="46" y="58" width="42" height="9" rx="3" fill="#fff" {S}/>
<rect x="16" y="40" width="36" height="9" rx="3" fill="#fff" {S}/>
<circle cx="70" cy="44" r="5" fill="none" stroke="{OL}" stroke-width="8"/>
<circle cx="70" cy="44" r="5" fill="none" stroke="#ffd23f" stroke-width="4"/>
<path d="M70 49 V56 M70 53 H74" stroke="#ffd23f" stroke-width="3.5" stroke-linecap="round"/>
<path d="M20 40 Q18 14 34 14 Q50 14 48 40Z" fill="#80ed99" {S}/>
<ellipse cx="28" cy="22" rx="3.5" ry="2.5" fill="#fff" opacity=".7"/>
{face(34, 26, 5, 2.4, 3.5)}''')

ICONS['arrow-puzzle'] = (('#56d0f5', '#3a4fd9'), f'''
<path d="M50 16 L80 32 L50 48 L20 32Z" fill="#ffffff" {S}/>
<path d="M20 32 L50 48 V84 L20 68Z" fill="#dfe7ff" {S}/>
<path d="M50 48 L80 32 V68 L50 84Z" fill="#aebdff" {S}/>
<path d="M40 32 L52 26 L50 23 L60 24 L58 32 L55 29 L44 35Z" fill="#ff6b6b" stroke="{OL}" stroke-width="2" stroke-linejoin="round"/>
<path d="M28 52 L40 58 M28 60 L36 64 M58 70 L72 62 M58 60 L66 56" stroke="{OL}" stroke-width="2.5" stroke-linecap="round" opacity=".5"/>
<path d="M76 54 L92 46" stroke="#ffd23f" stroke-width="4" stroke-linecap="round"/>
<path d="M90 40 L96 44 L90 52Z" fill="#ffd23f"/>''')

ICONS['deadstep'] = (('#694d88', '#251633'), f'''
<path d="M21 82 V43 A29 29 0 0 1 79 43 V82Z" fill="#b68fbb" {S}/>
<path d="M31 82 V44 A19 19 0 0 1 69 44 V82Z" fill="#422b54" {S}/>
<path d="M23 47 H30 M70 47 H77 M24 62 H30 M70 62 H77" fill="none" stroke="#6e5181" stroke-width="3"/>
<path d="M50 43 L57 51 V66 H43 V51Z" fill="#e2e5f2" {S}/>
<path d="M38 67 H62 M50 67 V78" fill="none" stroke="#ffce70" stroke-width="4" stroke-linecap="round"/>
{sparkle(65, 28, 7, '#ffce70')}''')

ICONS['parapo'] = (('#55c5ed', '#5270a3'), f'''
<path d="M25 53 V33 Q25 28 32 28 H66 Q74 28 76 36 L81 52Z" fill="#ffe6a1" {S}/>
<path d="M30 36 H42 V49 H30Z M47 36 H59 V49 H47Z M64 36 H72 L76 49 H64Z" fill="#486785" {S}/>
<path d="M16 48 H77 Q85 48 87 57 L90 69 Q90 75 84 75 H17 Q12 75 12 70 V54 Q12 48 16 48Z" fill="#ffb444" {S}/>
<path d="M14 60 H87 V67 H14Z" fill="#ff637f"/>
<circle cx="30" cy="74" r="10" fill="#39435f" {S}/>
<circle cx="73" cy="74" r="10" fill="#39435f" {S}/>
<circle cx="30" cy="74" r="4" fill="#d7ebff"/>
<circle cx="73" cy="74" r="4" fill="#d7ebff"/>
<circle cx="84" cy="56" r="4" fill="#fff5d8" {S}/>
<path d="M42 56 H64" stroke="#fff5d8" stroke-width="3" stroke-linecap="round"/>''')

ICONS['emojiblitz'] = (('#a36bff', '#35236b'), f'''
<path d="M12 52 H25 M9 63 H22 M66 73 H86" stroke="#6bffe3" stroke-width="4" stroke-linecap="round"/>
<circle cx="44" cy="52" r="25" fill="#ffd23f" {S}/>
<circle cx="35" cy="49" r="3" fill="{OL}"/>
<circle cx="52" cy="49" r="3" fill="{OL}"/>
<path d="M34 58 Q44 69 54 58" fill="none" {S}/>
<path d="M77 15 L65 40 H75 L68 56 L91 30 H80 L86 15Z" fill="#6bffe3" {S}/>''')

ICONS['deepdig'] = (('#984bee', '#2b1a4a'), f'''
<path d="M11 75 L32 59 L59 69 L83 57 L99 73 V100 H1 V84Z" fill="#55346f" {S}/>
<path d="M68 73 L77 65 L86 73 L77 88Z" fill="#71eed7" {S}/>
<path d="M20 81 L57 35 L66 42 L30 88 Q26 92 20 87Z" fill="#e79859" {S}/>
<path d="M24 23 Q46 14 67 29 Q84 41 89 62 L76 55 Q68 43 57 36 Q42 26 24 23Z" fill="#f9d569" {S}/>
{sparkle(24, 47, 6, '#fff0a8')}''')

ICONS['hordessurvivor'] = (('#ff5a4e', '#3a0f2a'), f'''
<circle cx="18" cy="30" r="10" fill="#9b6bff" {S}/>
<circle cx="84" cy="36" r="10" fill="#9b6bff" {S}/>
<circle cx="20" cy="80" r="10" fill="#9b6bff" {S}/>
<circle cx="82" cy="82" r="10" fill="#9b6bff" {S}/>
<path d="M14 30 H16 M20 30 H22 M80 36 H82 M86 36 H88 M16 80 H18 M22 80 H24 M78 82 H80 M84 82 H86" stroke="{OL}" stroke-width="3" stroke-linecap="round"/>
<path d="M50 10 L58 22 V62 H42 V22Z" fill="#e3edf5" {S}/>
<path d="M30 62 H70 V70 H30Z" fill="#ffd23f" {S}/>
<path d="M45 70 H55 V86 H45Z" fill="#a0603a" {S}/>
<circle cx="50" cy="90" r="5" fill="#ffd23f" {S}/>
{sparkle(66, 20, 6)}''')

ICONS['catlogic'] = (('#f5d7ad', '#bd7967'), f'''
<path d="M23 48 L21 21 Q21 17 25 19 L42 31 Q50 28 58 31 L75 19 Q79 17 79 21 L77 48 Q84 57 80 68 Q75 81 50 82 Q25 81 20 68 Q16 57 23 48Z" fill="#eda762" {S}/>
<path d="M26 25 L36 33 L27 40Z M74 25 L64 33 L73 40Z" fill="#f8c1b5"/>
<ellipse cx="50" cy="67" rx="18" ry="10" fill="#fff1d8"/>
<path d="M44 32 L46 41 M50 31 V41 M56 32 L54 41" stroke="#aa583b" stroke-width="2.5" stroke-linecap="round"/>
<circle cx="37" cy="55" r="3" fill="{OL}"/><circle cx="63" cy="55" r="3" fill="{OL}"/>
<path d="M47 62 H53 L50 65Z" fill="#9e4e4d"/>
<path d="M50 65 Q48 71 43 68 M50 65 Q52 71 57 68 M26 62 L15 60 M26 67 L15 69 M74 62 L85 60 M74 67 L85 69" fill="none" stroke="{OL}" stroke-width="1.7" stroke-linecap="round"/>
{sparkle(86, 34, 5, '#fff1d8')}''')

ICONS['skystacker'] = (('#5fc8ff', '#3b2a8a'), f'''
<path d="M24 78 L50 91 L76 78 L76 86 L50 99 L24 86Z" fill="#7b5cd6" {S}/>
<path d="M24 78 L50 65 L76 78 L50 91Z" fill="#a98bff" {S}/>
<path d="M28 60 L50 71 L72 60 L72 68 L50 79 L28 68Z" fill="#e2508a" {S}/>
<path d="M28 60 L50 49 L72 60 L50 71Z" fill="#ff86b4" {S}/>
<path d="M32 42 L50 51 L68 42 L68 50 L50 59 L32 50Z" fill="#f0a020" {S}/>
<path d="M32 42 L50 33 L68 42 L50 51Z" fill="#ffd23f" {S}/>
<path d="M74 22 L86 28 L86 34 L74 28Z" fill="#f0a020" {S} transform="rotate(18 80 28)"/>
{sparkle(30, 22, 7, '#fff7c2')}''')

ICONS['tankbrawl'] = (('#ffc35a', '#e2457a'), f'''
<circle cx="20" cy="68" r="12" fill="#fff3c4" opacity=".85"/>
<path d="M79 18 Q85 5 91.5 8.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="0.1 5.2"/>
<circle cx="92" cy="10" r="3" fill="#22183a"/>
<path d="M-2 82 Q24 74 48 80.5 Q72 87 102 75 V102 H-2Z" fill="#3b2a66" stroke="#22183a" stroke-width="3" stroke-linejoin="round"/>
<path d="M-2 90 Q30 84 56 90 Q80 95 102 88 V102 H-2Z" fill="#2c1f4f"/>
<g transform="translate(48 81) scale(1.24)" stroke-linejoin="round" stroke-linecap="round">
<ellipse cx="0" cy="1" rx="25" ry="4" fill="#000" opacity=".25"/>
<g transform="translate(0 -26) rotate(-42)"><rect x="0" y="-3.5" width="21" height="7" rx="3" fill="#2b2540" stroke="#22183a" stroke-width="2.6"/><circle cx="24" cy="0" r="5" fill="#36c5b4" stroke="#22183a" stroke-width="2.6"/></g>
<rect x="-21" y="-11" width="42" height="12" rx="6" fill="#2b2540" stroke="#22183a" stroke-width="2.6"/>
<g fill="#8c84a8"><circle cx="-14" cy="-5" r="3.6"/><circle cx="-5" cy="-5" r="3.6"/><circle cx="4" cy="-5" r="3.6"/><circle cx="13" cy="-5" r="3.6"/></g>
<g fill="none" stroke="#c9c2df" stroke-width="2"><polyline points="-13,-10 -7,-11.4 -13,-12.8 -7,-14.2 -13,-15.6 -7,-17 -13,-18.4"/><polyline points="6,-10 12,-11.4 6,-12.8 12,-14.2 6,-15.6 12,-17 6,-18.4"/></g>
<rect x="-19" y="-15" width="38" height="5" rx="2.5" fill="#16796d" stroke="#22183a" stroke-width="2.6"/>
<line x1="-17" y1="-21" x2="-19" y2="-44" stroke="#22183a" stroke-width="2"/>
<path d="M-19 -44 Q-25 -42 -31 -39 L-19 -35Z" fill="#ffd166" stroke="#22183a" stroke-width="1.6"/>
<circle cx="0" cy="-26" r="13" fill="#36c5b4" stroke="#22183a" stroke-width="2.6"/>
<rect x="-12.5" y="-26" width="25" height="4" fill="#16796d"/>
<ellipse cx="-5" cy="-32" rx="4.5" ry="2.5" transform="rotate(-29 -5 -32)" fill="#fff" opacity=".7"/>
<circle cx="6" cy="-28" r="3.4" fill="#22183a"/><circle cx="6.9" cy="-28.9" r="1.4" fill="#7dfcff"/>
</g>''')

ICONS['emberhollow'] = (('#2a7a9c', '#0e1a3c'), f'''
<defs><radialGradient id="emberhollow-glow"><stop offset="0" stop-color="#ffb35c" stop-opacity=".75"/><stop offset="1" stop-color="#ffb35c" stop-opacity="0"/></radialGradient><linearGradient id="emberhollow-fire" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffd65c"/><stop offset="1" stop-color="#ff6a3c"/></linearGradient></defs>
<g fill="#fff"><circle cx="14" cy="22" r="1.4" opacity=".8"/><circle cx="84" cy="14" r="1.2" opacity=".7"/><circle cx="90" cy="40" r="1" opacity=".6"/><circle cx="10" cy="48" r="1" opacity=".6"/></g>
<path d="M78 24 l1.6 4.4 4.4 1.6 -4.4 1.6 -1.6 4.4 -1.6 -4.4 -4.4 -1.6 4.4 -1.6z" fill="#fff3c4"/>
<circle cx="50" cy="50" r="38" fill="url(#emberhollow-glow)"/>
<path d="M24 76 L34 88 Q50 98 66 88 L76 76Z" fill="#6b4a32" stroke="#22183a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
<path d="M40 86 L46 92 M58 84 L54 91" stroke="#4a3122" stroke-width="2" stroke-linecap="round"/>
<path d="M13 75 Q50 64 87 75 Q50 84 13 75Z" fill="#5fae5a" stroke="#22183a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
<g transform="translate(13.2 9) scale(1.16)" stroke-linejoin="round" stroke-linecap="round">
<path d="M32 3c5 11 17 19 17 35a17 17 0 0 1-34 0c0-9 5-15 8-21 1 6 4 10 7 10-3-9-1-17 2-24z" fill="url(#emberhollow-fire)" stroke="#22183a" stroke-width="2.6"/>
<path d="M32 31c3 5 8 8 8 15a8 8 0 0 1-16 0c0-5 4-9 8-15z" fill="#fff4cc" opacity=".95"/>
<ellipse cx="28.6" cy="43" rx="2.1" ry="2.8" fill="#22183a"/><ellipse cx="35.4" cy="43" rx="2.1" ry="2.8" fill="#22183a"/>
<circle cx="29.3" cy="42" r=".8" fill="#fff"/><circle cx="36.1" cy="42" r=".8" fill="#fff"/>
<path d="M30 48.5 Q32 50.3 34 48.5" fill="none" stroke="#22183a" stroke-width="1.4"/>
</g>''')

ICONS['echovault'] = (('#1e3a5f', '#070b16'), f'''
<g fill="none" stroke="#38e1c8" stroke-linecap="round">
  <circle cx="50" cy="54" r="38" stroke-width="2.5" opacity=".25"/>
  <circle cx="50" cy="54" r="29" stroke-width="3" opacity=".45"/>
  <circle cx="50" cy="54" r="21" stroke-width="3.5" opacity=".7"/>
</g>
<circle cx="50" cy="54" r="14" fill="#2b3b55" {S}/>
<circle cx="50" cy="54" r="6.5" fill="none" stroke="#9fb3c8" stroke-width="2.5"/>
<path d="M50 44.5 V63.5 M40.5 54 H59.5" stroke="#9fb3c8" stroke-width="2.5" stroke-linecap="round"/>
<circle cx="50" cy="54" r="2.4" fill="#38e1c8"/>
{sparkle(78, 22, 5, '#bff7ee')}''')

ICONS['glassbalance'] = (('#ff8a3d', '#7a1f0e'), f'''
<defs><linearGradient id="glassbalance-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#38bdf8"/></linearGradient></defs>
<rect x="46" y="4" width="8" height="20" rx="2" fill="#64748b" {S}/>
<path d="M41 24 H59 V31 Q76 41 76 59 Q76 80 50 84 Q24 80 24 59 Q24 41 41 31Z" fill="url(#glassbalance-glass)" {S}/>
<ellipse cx="37" cy="55" rx="4" ry="11" fill="#fff" opacity=".55"/>
<path d="M28 66 Q50 72 72 66" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/>
{sparkle(80, 26, 5, '#fff3c4')}''')

ICONS['magniflick'] = (('#2563eb', '#1a1446'), f'''
<path d="M30 26 V54 A20 20 0 0 0 70 54 V26" fill="none" stroke="{OL}" stroke-width="20"/>
<path d="M30 26 V54 A20 20 0 0 0 50 74" fill="none" stroke="#ff3b5c" stroke-width="14"/>
<path d="M70 26 V54 A20 20 0 0 1 50 74" fill="none" stroke="#00d2ff" stroke-width="14"/>
<rect x="21" y="16" width="18" height="11" rx="2" fill="#e5e7eb" {S}/>
<rect x="61" y="16" width="18" height="11" rx="2" fill="#e5e7eb" {S}/>
<circle cx="50" cy="44" r="8" fill="#fbbf24" {S}/>
<path d="M50 30 V22 M40 34 L35 29 M60 34 L65 29" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>''')
ICONS['live-wire'] = (('#ffd23f', '#e0762b'), f'''
<path d="M8 30 C30 30 34 64 50 64" fill="none" stroke="{OL}" stroke-width="11" stroke-linecap="round"/>
<path d="M8 30 C30 30 34 64 50 64" fill="none" stroke="#e5484d" stroke-width="6" stroke-linecap="round"/>
<path d="M92 30 C70 30 66 64 50 64" fill="none" stroke="{OL}" stroke-width="11" stroke-linecap="round"/>
<path d="M92 30 C70 30 66 64 50 64" fill="none" stroke="#3b82f6" stroke-width="6" stroke-linecap="round"/>
<rect x="36" y="52" width="28" height="18" rx="6" fill="#2a3050" {S}/>
<path d="M54 12 L36 46 H50 L44 76 L66 38 H52 L60 12Z" fill="#fff6c7" {S}/>
<rect x="40" y="70" width="5" height="12" rx="1.5" fill="#c9ccd6" {S}/>
<rect x="55" y="70" width="5" height="12" rx="1.5" fill="#c9ccd6" {S}/>''')

ICONS['draw-a-bridge'] = (('#6fa8ff', '#2f5bea'), f'''
<path d="M8 70 H30 V100 H8Z" fill="#c98f5a" {S}/>
<path d="M70 70 H92 V100 H70Z" fill="#c98f5a" {S}/>
<path d="M8 70 H30 M70 70 H92" stroke="#5fae5a" stroke-width="5"/>
<path d="M26 70 Q50 84 74 70" fill="none" stroke="{OL}" stroke-width="10" stroke-linecap="round"/>
<path d="M26 70 Q50 84 74 70" fill="none" stroke="#9db4ff" stroke-width="5" stroke-linecap="round"/>
<rect x="33" y="52" width="30" height="13" rx="5" fill="#ffc93c" {S}/>
<rect x="41" y="44" width="15" height="10" rx="4" fill="#bfe3ff" {S}/>
<circle cx="41" cy="67" r="5" fill="{OL}"/><circle cx="56" cy="67" r="5" fill="{OL}"/>
<path d="M80 14 L90 26 L58 58 L46 62 L50 50Z" fill="#ffd23f" {S}/>
<path d="M80 14 L90 26 L85 31 L75 19Z" fill="#ff86b4" {S}/>
<path d="M50 50 L46 62 L58 58Z" fill="#f4e7c8" {S}/>
<ellipse cx="22" cy="30" rx="8" ry="6" fill="#ffc93c" {S}/>
<path d="M19 25 V35 M24 25 V35" stroke="{OL}" stroke-width="2.4"/>
<ellipse cx="19" cy="21" rx="4" ry="5" fill="#e8f4ff" {S}/>
{sparkle(64, 30, 5, '#fff7c2')}''')

ICONS['brain-twist'] = (('#3fa9f5', '#2563eb'), f'''
<circle cx="50" cy="48" r="25" fill="{OL}"/><circle cx="30" cy="46" r="17" fill="{OL}"/><circle cx="70" cy="46" r="17" fill="{OL}"/>
<circle cx="40" cy="30" r="16" fill="{OL}"/><circle cx="60" cy="30" r="16" fill="{OL}"/><circle cx="37" cy="62" r="16" fill="{OL}"/><circle cx="63" cy="62" r="16" fill="{OL}"/>
<circle cx="50" cy="48" r="22" fill="#ff8fb6"/><circle cx="30" cy="46" r="14" fill="#ff8fb6"/><circle cx="70" cy="46" r="14" fill="#ff8fb6"/>
<circle cx="40" cy="30" r="13" fill="#ff8fb6"/><circle cx="60" cy="30" r="13" fill="#ff8fb6"/><circle cx="37" cy="62" r="13" fill="#ff8fb6"/><circle cx="63" cy="62" r="13" fill="#ff8fb6"/>
<path d="M30 33 q6 -6 12 0 M58 30 q6 -6 12 1" fill="none" stroke="#d9567f" stroke-width="2.4" stroke-linecap="round"/>
<circle cx="42" cy="50" r="7" fill="#fff" {S}/><circle cx="58" cy="50" r="7" fill="#fff" {S}/>
<circle cx="44" cy="51" r="3" fill="{OL}"/><circle cx="60" cy="51" r="3" fill="{OL}"/>
<path d="M43 62 q7 7 14 0" fill="none" stroke="{OL}" stroke-width="2.6" stroke-linecap="round"/>
<path d="M76 70 q10 6 6 16 q-4 8 -12 4" fill="none" stroke="#ffd23f" stroke-width="6" stroke-linecap="round"/>
<path d="M66 86 l6 6 l2 -9z" fill="#ffd23f"/>
{sparkle(84, 18, 7, '#fff7c2')}{sparkle(16, 80, 5, '#fff7c2')}''')

ICONS['fusebox'] = (('#1d979c', '#122953'), f'''
<path d="M8 12V30H25M93 23H84V9M9 87H22V71M91 93V72H79" stroke="#6bfaff" stroke-width="4" fill="none"/>
<rect x="16" y="30" width="68" height="54" rx="16" fill="#16859d" {S}/>
<rect x="22" y="38" width="56" height="39" rx="13" fill="#0a203e" {S}/>
<path d="M19 39Q20 11 50 11T81 39Z" fill="#ffb020" {S}/>
<rect x="42" y="8" width="16" height="29" rx="4" fill="#ffdb54" {S}/>
<path d="M12 38Q50 29 88 38L86 46Q50 41 14 46Z" fill="#ffda44" {S}/>
<path d="M33 56v7m34-7v7M44 65q6 7 12 0" stroke="#68fff1" stroke-width="5" stroke-linecap="round" fill="none"/>
<path d="M83 49L65 72H76L71 92 94 62H82Z" fill="#ffcf30" {S}/>
{sparkle(17, 14, 7, '#fff4af')}{sparkle(15, 72, 4, '#fff4af')}''')

ICONS['vanguardduel'] = (('#23559d', '#0d1635'), f'''
<g transform="rotate(-15 40 54)"><rect x="12" y="22" width="46" height="63" rx="6" fill="#e45451" {S}/></g>
<g transform="rotate(15 60 54)"><rect x="42" y="22" width="46" height="63" rx="6" fill="#47c6ff" {S}/></g>
<path d="M50 8L83 25 78 67 50 91 22 67 17 25Z" fill="#ffcb58" {S}/>
<path d="M50 17L75 30 71 63 50 80 29 63 25 30Z" fill="#192e58" {S}/>
<path d="M50 17L75 30 71 63 50 80Z" fill="#0b1939"/>
<path d="M30 32L50 45 70 32 50 71Z" fill="#ffd362" {S}/>
<path d="M30 32L50 45V58Z" fill="#fff4bb"/>
<path d="M50 20L58 31 50 41 42 31Z" fill="#ff5356" {S}/>
{sparkle(82, 15, 7, '#fff2b7')}{sparkle(16, 74, 5, '#fff2b7')}''')

ICONS['horse-rush'] = (('#7fd36b', '#2f8a3c'), f'''
<path d="M8 40H24M5 52H21M9 64H23" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>
<path d="M32 88L35 54Q37 31 52 22L57 12 62 23Q74 29 82 45Q86 54 80 58Q74 61 66 55L59 51Q55 68 61 88Z" fill="#b8733d" {S}/>
<path d="M35 54Q31 37 44 24L50 21Q40 34 41 50L39 64Z" fill="#4a2a1a" {S}/>
<path d="M66 55Q74 61 80 58Q86 54 82 45L74 50Z" fill="#e8b98a"/>
<circle cx="63" cy="35" r="3.4" fill="{OL}"/>
<circle cx="78" cy="51" r="2" fill="{OL}"/>
<path d="M40 70Q50 66 60 70" fill="none" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/>
{sparkle(84, 18, 7, '#fff2b7')}''')

ICONS['mecha-pirate'] = (('#ff9a4a', '#a3264a'), f'''
<path d="M20 56L10 60V76L22 80ZM80 56L90 60V76L78 80Z" fill="#d9a03a" {S}/>
<path d="M24 34H76L80 72 66 90H34L20 72Z" fill="#39415c" {S}/>
<path d="M35 72H65L60 90H40Z" fill="#efe6d2" {S}/>
<path d="M45 75V87M50 75V87M55 75V87" stroke="{OL}" stroke-width="2.6" stroke-linecap="round"/>
<path d="M25 52H75L73 67H27Z" fill="#171b2b" {S}/>
<path d="M31 57L45 60 43 65H32Z" fill="#3dffd0"/>
<path d="M46 53L56 60M71 64L73 66" stroke="{OL}" stroke-width="4"/>
<path d="M54 53H73L71 66 63 71 55 65Z" fill="#c92f3c" {S}/>
<path d="M6 46Q13 17 34 19Q42 8 50 8Q58 8 66 19Q87 17 94 46Q72 36 50 36Q28 36 6 46Z" fill="#262c42" {S}/>
<path d="M10 43Q29 32 50 32Q71 32 90 43" fill="none" stroke="#ffc94a" stroke-width="4" stroke-linecap="round"/>
<circle cx="50" cy="19" r="7" fill="#efe6d2"/><rect x="46" y="23" width="8" height="6" rx="1.5" fill="#efe6d2"/>
<circle cx="47.3" cy="19.5" r="1.9" fill="{OL}"/><circle cx="52.7" cy="19.5" r="1.9" fill="{OL}"/>
{sparkle(86, 14, 6, '#fff2b7')}''')

def svg(slug, bg, body, standalone=True):
    c1, c2 = bg
    inner = (f'<defs><linearGradient id="{slug}-bg" x1="0" y1="0" x2="0.4" y2="1">'
             f'<stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient></defs>'
             f'<rect width="100" height="100" fill="url(#{slug}-bg)"/>'
             f'<ellipse cx="30" cy="4" rx="70" ry="34" fill="#fff" opacity=".12"/>'
             f'{body.strip()}')
    if standalone:
        return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="512" height="512">{inner}</svg>\n'
    return inner

os.makedirs(OUT, exist_ok=True)
for slug, (bg, body) in ICONS.items():
    with open(os.path.join(OUT, f'{slug}.svg'), 'w') as f:
        f.write(svg(slug, bg, body))

if not SHEET:
    print(len(ICONS), 'icons')
    sys.exit()

# Contact sheet for review: 6 per row, labelled.
cols, cell = 6, 120
rows = math.ceil(len(ICONS) / cols)
parts = []
for i, (slug, (bg, body)) in enumerate(ICONS.items()):
    x, y = (i % cols) * cell + 10, (i // cols) * (cell + 16) + 10
    parts.append(f'<svg x="{x}" y="{y}" width="100" height="100" viewBox="0 0 100 100">{svg(slug, bg, body, False)}</svg>'
                 f'<text x="{x + 50}" y="{y + 114}" font-family="Arial" font-size="10" text-anchor="middle">{slug}</text>')
W, H = cols * cell + 10, rows * (cell + 16) + 10
with open(SHEET, 'w') as f:
    f.write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><rect width="{W}" height="{H}" fill="#f4f4f4"/>{"".join(parts)}</svg>')
print(len(ICONS), 'icons')
