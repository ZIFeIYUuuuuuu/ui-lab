# Emoji data

The picker uses [Unicode Emoji 16.0](https://www.unicode.org/Public/emoji/16.0/emoji-test.txt) and [CLDR English](https://raw.githubusercontent.com/unicode-org/cldr-json/main/cldr-json/cldr-annotations-full/annotations/en/annotations.json) and [Simplified Chinese](https://raw.githubusercontent.com/unicode-org/cldr-json/main/cldr-json/cldr-annotations-full/annotations/zh/annotations.json) keyword annotations retrieved on 2026-12-31 UTC. The Unicode License v3 is included.

Each array entry is a base emoji, an English label, a search string built from the annotations and optionally the ordered uniform skin tones. Mixed skin tones for multiple people are omitted. Glyphs come from the viewer's operating system. Recently added characters can be missing on earlier systems.

To regenerate, run `node reports/component-scout-2026-12-31/emoji-data.mjs /directory/with/inputs`. The script takes local copies of the linked files named emoji-test-16.txt, annotations-en.json and annotations-zh.json and writes JSON to standard output.
