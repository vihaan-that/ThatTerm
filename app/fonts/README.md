Subset, self-hosted fonts. The browser downloads only what the page prints.

- `dela-gothic-one`: Latin.
- `shantell-sans`: Latin, weights 400 to 700. The unused `BNCE` and `INFM` axes are pinned at 0.
- `hack`: Latin plus the arrows, box drawing and blocks the terminal art needs.
- The five masthead faces hold only the letters of `issue.cover.name` (AHINPRTV). If the name changes, subset them again.

To rebuild one from its Google Fonts file:

    pip install fonttools brotli
    pyftsubset Bungee.ttf --flavor=woff2 --layout-features=kern --name-IDs=0,1,2,4,6,13,14 --text=AHINPRTV --output-file=bungee.woff2

For Shantell Sans, first run `fonttools varLib.instancer ShantellSans.ttf INFM=0 BNCE=0 wght=400:700`.

Licences: OFL, except Special Elite (Apache 2.0) and Hack (MIT). Each file's name table carries its copyright and licence.
