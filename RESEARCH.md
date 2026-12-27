# Preservation research

[Campaign history](docs/history.html) · [Daily index](docs/guide.html) · [Radio lab](docs/signals.html)

The history draws on the BioShock Wiki snapshot credited in its source register. The timeline contains one short editorial entry for each of 176 wiki days. The 87 audio references are catalog rows from that wiki, not a claim of 87 unique playable files. No later Flash modules are bundled. The timeline and the independent archive selector count days differently.

## Reproduce the signal analysis

From the repository root, with FFmpeg on PATH and NumPy and SciPy installed, run python stereo.py. This reads only docs/radio1.mp3 through docs/radio4.mp3. It decodes each to two 22,050 Hz channels, measures left and right correlation and the ratio of side to center standard deviations, then calculates normalized cross-correlations for every pair. The first column of each pair row identifies center (0) or side (1). Positive lag means the first recording is later. Values use the full track energy, not just the overlap.

The frequency scan uses Hann windows of 4,096 samples and an 8,192-point transform. The shorter time check uses 2,048 samples and a 4,096-point transform. Around each target frequency, a maximum within 9 Hz is compared with the local median within 110 Hz. Results are grouped in nine-frame blocks, about 101 ms. The analysis reports approximate times, not frame-accurate edits. The browser uses 512-sample windows for responsive visualization and may decode MP3 padding differently. No message or deliberate masking has been established.

## Static audit of the original map

SHA-256 a77ec0534e2acb8c914f407f7f417065cc4fbf8b6146f5071040a6cd702b554d. Use JPEXS 26.6.0 with -dumpSWF docs/somethinginthesea.swf and -export script output docs/somethinginthesea.swf (for bytecode use -format script:pcodehex -export script in a separate output directory).

* All eleven copies in the supplied archive have the same hash. The decompressed size including the header is 1,007,205 bytes, matching the declaration. No trailing data after the zlib stream or DefineBinaryData tag was found.
* Sprite 13 (paper01a) is exported, but no PlaceObject references it in the unmodified movie. No direct attachment by name was found in the surviving main script. This is a candidate for external use, not proof that the clipping was discarded.
* Sprites 67–92 are six-byte class containers. DoInitAction and export records associate these with code. IDs 13, 15, 21–23, 26, 29, 32, 35, 38, 41, 44, 47, 50, 53, 54, 56, 59, 62, 63 and 66 account for the 21 other sprites. The four text fields read %, 100, loading... and sound.
* In frame_2/DoAction.as, bg_flicker can animate mapBlack and call kill_flicker. It has no direct caller in the surviving main timeline. External day files could call it. The inspection routines expect evidence objects supplied at runtime. The reported unused status applies only to the supplied material.
* All nine sound exports are referenced by name. The random radio function checks every five seconds and dispatches one of four clips for values 1 through 4 after rounding a uniform random value times ten. This does not imply every clip must be heard in a short session.

## Boundaries

The original Office, Boat and live events cannot be audited for unused assets from their HTML wrappers. The playable map is a partial reconstruction, and the different browser audio views are research derivatives. No secret dialogue has been transcribed. The March 2009 discussion linked in the history predates this project and already reports the missing second marker.
