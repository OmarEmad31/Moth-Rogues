# Moth Rogues — Brand Book, Vol. 0

A preliminary, interactive brand book for Moth Rogues, a clothing label from Cairo.

It covers introduction, philosophy, positioning, community, visual identity, product (Issue 01), communication, experience, future, and a decisions ledger.

## Run it locally

It is a static site. From this folder:

```
python -m http.server 5173
```

Then open http://localhost:5173.

## Notes

- Animation uses GSAP 3.13 (ScrollTrigger, SplitText, DrawSVG), loaded from cdnjs.
- Fonts load from Google Fonts: Archivo, Schibsted Grotesk, Courier Prime, Herr Von Muellerhoff.
- Photographs are Unsplash placeholders, credited in `assets/img/CREDITS.txt`. People and stories are fictional.
- Garment drawings in `assets/img/mock/` come from the Issue 01 mockups.

## Showroom (`/showroom/`)

An interactive lookbook for Issue 01: pick pieces per slot (headwear, tops, outerwear, bottoms, footwear, accessories), change colours, save, compare, share and export looks. Plain ES modules with GSAP, no build step.

**The stage.** Product shots on a studio card, drawn on a 2D canvas (`js/lookboard.js`): a flat-lay of the whole look, plus Front, Back and Detail views of the selected piece. Back is only offered where the brand book has a back drawing. The shots are the flat mockups from `assets/img/mock/`, cut out of their grey card by `showroom/tools/shots/cutout.py` (run it from the repo root after adding or redrawing a mockup).

**Still to come.** Product photography of the real pieces can replace the cut-outs one file at a time in `showroom/assets/shots/`. Prices and sizes are not set yet and show as "to be confirmed".
