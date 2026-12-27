# Beyond-the-Sea

[Open the Part I restoration](https://shelbeeely.github.io/Beyond-the-Sea/)

An unofficial preservation experiment for There’s Something in the Sea. The native mobile map uses the recovered artwork and handwriting, with a zoomable day view, newspaper reader and day-by-day Office and Boat summaries. No Flash runtime is needed on the home page. The previous Ruffle version remains available in Archive. The active marker highlight and navigation are modern additions.

## Provenance

The original somethinginthesea.swf is unchanged. Its SHA-256 is a77ec0534e2acb8c914f407f7f417065cc4fbf8b6146f5071040a6cd702b554d. The original loader supplies the map, markers, paper01a sprite and ambient audio. clipping.png is bitmap 11 exported from the same file with JPEXS 26.6.0.

All day movies and top.swf are replacements. They supply day numbers to reveal surviving map layers together. Day 1 attaches the paper sprite through the original init function. The wiki confirms Day 1. Position, scale and angle are reconstruction choices. The accessible HTML reader replaces unreliable Flash click handling. The original day evidence, top layer and subsequent chapters remain missing.

## Hosting

Serve docs over HTTP with python -m http.server 8000 --directory docs. Open http://localhost:8000/. Only docs/flash.html uses Ruffle 0.8.0. To run that optional page locally, copy the npm package directory into docs/ruffle. GitHub Pages can serve main /docs directly. The Actions deployment bundles the same runtime locally.

## Rebuild replacement modules

From the project root run python tools/gen.py, then java -jar /path/to/ffdec.jar -importScript docs/day1.swf day1-built.swf tools/imp and copy day1-built.swf to docs/day1.swf. This replaces only generated modules. JPEXS version 26.6.0 was used.

## [Field notes](docs/guide.html)

The searchable index covers 10 map, 113 office and 53 boat entries from the BioShock Wiki. Its numbering is independent of the 186 external snapshots indexed by Mark Meltzer Lives. No later chapter movies are bundled. See the guide for attribution and revision links.


## Campaign documentation and sound research

[Read the history](docs/history.html) for the campaign narrative, daily record, puzzles, live events, ending and source register. [Open the radio lab](docs/signals.html) to isolate channels, filter audio and explore reverse playback. See [research notes](RESEARCH.md) for the asset audit, signal measurements and reproducibility instructions. The timing and spectrum observations do not establish a hidden message.

