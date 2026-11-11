#!/usr/bin/env bash
# Fetches the open datasets used by scripts/build_data.py into ./data-src
# (sparse + shallow clones, so only the needed folders are downloaded).
set -euo pipefail
DEST="${DATA_SRC:-data-src}"
mkdir -p "$DEST"
cd "$DEST"

# 1. Theographic Bible Metadata (CC BY-SA 4.0): KJV text with entity links,
#    people, places, events, groups, Easton's Bible Dictionary.
if [ ! -d theo ]; then
  git clone --depth 1 --filter=blob:none --sparse https://github.com/robertrouse/theographic-bible-metadata.git theo
  (cd theo && git sparse-checkout set json)
fi

# 2. scrollmapper/bible_databases: public-domain translations (JSON) and the
#    OpenBible.info cross-reference set (CC BY) as SQL dumps.
if [ ! -d sm ]; then
  git clone --depth 1 --filter=blob:none --sparse https://github.com/scrollmapper/bible_databases.git sm
  (cd sm && git sparse-checkout set formats/json formats/sql/extras)
fi
if [ ! -d sblgnt ]; then git clone --depth 1 https://github.com/morphgnt/sblgnt.git sblgnt; fi
if [ ! -d morphhb ]; then git clone --depth 1 https://github.com/openscriptures/morphhb.git morphhb; fi
if [ ! -d strongs ]; then git clone --depth 1 https://github.com/openscriptures/strongs.git strongs; fi
echo "Done. Now run: npm run data:build and npm run data:orig"

# Church Fathers & Reformers commentary excerpts (public domain), used by scripts/build_fathers.py
if [ ! -d hcf ]; then
  git clone --depth 1 --filter=blob:none --sparse https://github.com/HistoricalChristianFaith/Commentaries-Database.git hcf
  (cd hcf && git sparse-checkout set "Augustine of Hippo" "John Chrysostom" "Jerome" "Ambrose of Milan" "Origen of Alexandria" "Athanasius of Alexandria" "Basil of Caesarea" "Gregory of Nazianzus" "Gregory of Nyssa" "Cyril of Alexandria" "Theodoret of Cyrus" "Bede" "Irenaeus" "Tertullian" "Clement of Alexandria" "Cyprian" "Hilary of Poitiers" "Ephrem the Syrian" "John Calvin" "Martin Luther" "Thomas Aquinas")
fi

# STEPBible-Data (CC BY 4.0): contextual glosses and edition variants, used by scripts/build_step.py
if [ ! -d step ]; then
  git clone --depth 1 --filter=blob:none --sparse https://github.com/STEPBible/STEPBible-Data.git step
  (cd step && git sparse-checkout set "Translators Amalgamated OT+NT")
fi
