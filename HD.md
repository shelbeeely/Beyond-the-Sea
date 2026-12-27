# Beyond the Sea · Restoration desk
Serve with python -m http.server 8000 --directory docs and open http://localhost:8000/hd.html. No internet is needed for comparison, overlays, listening or PNG export. Allow a few seconds for the worker to generate each image. Downloads exclude the handwritten overlays. Only the full GitHub site includes the Flash map and chapter guide.

## Sources
The original uploaded somethinginthesea.swf has SHA-256 a77ec0534e2acb8c914f407f7f417065cc4fbf8b6146f5071040a6cd702b554d.
JPEXS 26.6.0 exported bitmap 24 as map.jpg, bitmap 11 as clipping.png and sounds 4, 3, 2 and 1 as radio1–4. The loader file is unchanged. The browser worker creates 4× derivatives with a bounded high-pass adjustment, premultiplied cubic interpolation and a small overshoot limit. Results vary slightly by browser decoding. No generative restoration or transcription was used.

## Hidden layers
Sprite 54 contains placements named mapStuff_day1 and mapStuff_day3 through mapStuff_day10. layers.js stores each bitmap ID, x and y in stage pixels decoded from PlaceObject2 matrices (twips / 20), and its PNG. Layer 10 is bitmap 51, placed at 367.95,319.55. Its September 29 date falls between the September 28 letter and October 1 note in Mark Meltzer Writings. The time of the photograph is not established by this graphic.

## Radio
Use Python with NumPy, SciPy and ffmpeg on PATH to run python audio-analysis.py from this folder. The last four files in the listening room are derived 8 kHz mono comparisons. Waveform similarity is consistent with reuse of a recording or effect. It does not identify the source. Historical player discussion and technical caveats are linked on the page.
