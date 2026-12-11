#!/bin/sh
# Builds the IBM Carbon comparison copy of Sello into variants/carbon (not committed).
# Same pages and code as public/, plus tools/carbon/carbon.css; no redirect to the live address.
cd "$(dirname "$0")/../.."
rm -rf variants/carbon && cp -r public variants/carbon && rm -f variants/carbon/go.js
cp tools/carbon/carbon.css variants/carbon/carbon.css
for f in variants/carbon/*.html; do
  sed -i '/<script src="\/go.js"><\/script>/d' "$f"
  sed -i 's#\(<link rel="stylesheet" href="/app.css?v=[0-9]*">\)#\1\n<link rel="stylesheet" href="/carbon.css?v=1">#' "$f"
done
echo "built variants/carbon"
