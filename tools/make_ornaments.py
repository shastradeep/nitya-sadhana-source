#!/usr/bin/env python3
"""Generate the ornament SVGs in www/img (mandala, lotus border, corner filigree, divider, ground pattern)."""
import math, os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'www', 'img')
GOLD, RED, DEEP = '#d4a537', '#9b0a0f', '#5e0408'
f = lambda x: f'{x:.2f}'

def petal(cx, cy, r0, r1, a, w):
    """a lotus petal from radius r0 to r1 at angle a (deg), half-width w (deg)"""
    pts = []
    for t in (a - w, a, a + w):
        pass
    ra = math.radians
    x0, y0 = cx + r0 * math.cos(ra(a - w)), cy + r0 * math.sin(ra(a - w))
    x1, y1 = cx + r0 * math.cos(ra(a + w)), cy + r0 * math.sin(ra(a + w))
    xt, yt = cx + r1 * math.cos(ra(a)), cy + r1 * math.sin(ra(a))
    rm = (r0 + r1) / 2
    c0 = cx + rm * math.cos(ra(a - w * 1.6)), cy + rm * math.sin(ra(a - w * 1.6))
    c1 = cx + rm * math.cos(ra(a + w * 1.6)), cy + rm * math.sin(ra(a + w * 1.6))
    return f'M{f(x0)},{f(y0)} Q{f(c0[0])},{f(c0[1])} {f(xt)},{f(yt)} Q{f(c1[0])},{f(c1[1])} {f(x1)},{f(y1)}'

def mandala(color, stroke=0.6):
    c, p = 100, []
    for r in (96, 92, 70, 48, 30, 14, 6):
        p.append(f'<circle cx="{c}" cy="{c}" r="{r}"/>')
    for i in range(32): p.append(f'<path d="{petal(c, c, 70, 92, i * 360 / 32, 4.6)}"/>')
    for i in range(16): p.append(f'<path d="{petal(c, c, 48, 70, i * 360 / 16 + 11.25, 9)}"/>')
    for i in range(16): p.append(f'<path d="{petal(c, c, 52, 66, i * 360 / 16 + 11.25, 4.5)}"/>')
    for i in range(12): p.append(f'<path d="{petal(c, c, 30, 48, i * 30, 12)}"/>')
    for i in range(8): p.append(f'<path d="{petal(c, c, 14, 30, i * 45 + 22.5, 18)}"/>')
    for i in range(64):
        a = math.radians(i * 360 / 64); p.append(f'<circle cx="{f(c + 94 * math.cos(a))}" cy="{f(c + 94 * math.sin(a))}" r="0.9" fill="{color}"/>')
    for i in range(24):
        a = math.radians(i * 15)
        p.append(f'<line x1="{f(c + 6 * math.cos(a))}" y1="{f(c + 6 * math.sin(a))}" x2="{f(c + 14 * math.cos(a))}" y2="{f(c + 14 * math.sin(a))}"/>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><g fill="none" stroke="{color}" stroke-width="{stroke}">'
            + ''.join(p) + '</g></svg>')

def border():
    # a band of small lotus buds between two hairlines, gold on transparent (sits on red)
    w, h = 24, 14
    s = [f'<line x1="0" y1="0.6" x2="{w}" y2="0.6"/>', f'<line x1="0" y1="{h - 0.6}" x2="{w}" y2="{h - 0.6}"/>',
         f'<path d="M{w/2},{h-2.5} C{w/2-5},{h-6} {w/2-3},4 {w/2},2.6 C{w/2+3},4 {w/2+5},{h-6} {w/2},{h-2.5} Z"/>',
         f'<path d="M{w/2},{h-2.5} C{w/2-1.6},{h-6} {w/2-1.2},6 {w/2},4.6"/>',
         f'<path d="M2,{h-2.5} C3.5,{h-5} 6,{h-5} 7,{h-2.5}"/>', f'<path d="M{w-7},{h-2.5} C{w-6},{h-5} {w-3.5},{h-5} {w-2},{h-2.5}"/>',
         f'<circle cx="0" cy="{h/2}" r="0.9" fill="{GOLD}"/>', f'<circle cx="{w}" cy="{h/2}" r="0.9" fill="{GOLD}"/>']
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><g fill="none" stroke="{GOLD}" stroke-width="0.7">' + ''.join(s) + '</g></svg>'

def corner(color):
    # filigree for the top-left corner of a card; mirrored in CSS for the others
    s = ['<path d="M2,26 L2,6 Q2,2 6,2 L26,2"/>', '<path d="M5,22 L5,8 Q5,5 8,5 L22,5"/>',
         '<path d="M8,8 C14,8 16,12 13,14 C11,15.5 9,13 11,11.5"/>',
         '<path d="M8,8 C8,14 12,16 14,13 C15.5,11 13,9 11.5,11"/>',
         '<circle cx="8" cy="8" r="1.3"/>', '<path d="M26,2 q2,1.5 0,3"/>', '<path d="M2,26 q1.5,2 3,0"/>']
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 30" width="30" height="30"><g fill="none" stroke="{color}" stroke-width="0.8" stroke-linecap="round">' + ''.join(s) + '</g></svg>'

def divider(color):
    # flourish for section headings: line, scroll, diamond
    s = ['<line x1="0" y1="8" x2="64" y2="8"/>', '<path d="M64,8 C70,2 76,2 78,6 C80,10 75,12 73,9"/>',
         '<path d="M64,8 C70,14 76,14 78,10"/>', f'<path d="M84,8 L88,4 L92,8 L88,12 Z" fill="{color}"/>', '<circle cx="96" cy="8" r="1.2"/>']
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 16" width="100" height="16"><g fill="none" stroke="{color}" stroke-width="0.9">' + ''.join(s) + '</g></svg>'

def ground(color):
    # very fine four-petal motif for the page background
    c = 20
    s = [f'<path d="{petal(c, c, 1.5, 6, a, 22)}"/>' for a in (0, 90, 180, 270)] + [f'<circle cx="{c}" cy="{c}" r="0.8" fill="{color}"/>',
         '<circle cx="0" cy="0" r="0.6"/>', '<circle cx="40" cy="0" r="0.6"/>', '<circle cx="0" cy="40" r="0.6"/>', '<circle cx="40" cy="40" r="0.6"/>']
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="40" height="40"><g fill="none" stroke="{color}" stroke-width="0.5" opacity="0.5">' + ''.join(s) + '</g></svg>'

files = {'mandala-gold.svg': mandala(GOLD), 'mandala-red.svg': mandala(RED, 0.5), 'border.svg': border(),
         'corner.svg': corner(RED), 'corner-gold.svg': corner(GOLD), 'divider.svg': divider(RED), 'divider-gold.svg': divider(GOLD),
         'ground.svg': ground(RED), 'ground-dark.svg': ground(GOLD)}
for n, svg in files.items():
    open(os.path.join(OUT, n), 'w').write(svg)
print(len(files), 'svgs')
