# Content and evidence governance

The public Kingsmen dataset is an allowlisted projection from the original devotional neural archive. Themes retain stable IDs, titles, inferred status, date ranges, anchor references, books, motifs and Scripture-entry IDs. Scripture entries retain references, book, testament, day, date and theme ID. Network edges retain IDs, endpoints and shared references/books/motifs only. No private contributor identities, message highlights, audio analytics, raw Scripture quotations or speculative historical prose are published. Connections are editorial prompts, not proof. Do not invent missing days or imply historical chronology beyond recorded metadata.

The existing Kingdom Manual content remains in src/data/manual-data.js and interface translations in translations.js. Add content with unique IDs and verified rights. Keep private original sources, recordings, journals, critiques, database and historical versions outside this repo. Confirm permission before publishing additional material or Bible translations. Preserve source attribution and record correction separately; use synthetic data in tests.

See the [vision](THEOLOGY_AND_VISION.md) and [roadmap](ROADMAP.md).
## Architecture of the Well source adaptation

`src/kingsmen/well-guide.json` is the canonical guide, based on The Architecture of the Well (20 slide visuals) and Digging the Spiritual Well (514.8 seconds; visual landmarks sampled, narration not transcribed). Its four zone records and five movement records point to existing archive theme IDs, rather than duplicating themes or Scripture entries. The 20-slide index records source coverage and interpretive limitations. Suggested readings, archive associations and reflection prompts are editorial; video times are sampled landmarks. No raw media, quotations, personal data, or unverified comparative-doctrine detail is included. Confirm redistribution rights before publishing original media. Distinguish contested warfare interpretations from clinical claims, and do not imply that suffering proves disobedience.

## Release review

Compare the source projection, guide, Manual and translations to the previous release. Run the dataset and public-build tests before promotion. Record source permission, revision and editorial decisions in the approved private register. Publish only reviewed metadata and redacted evidence under [WCM-05 and WCM-06](ROADMAP.md).
