import csv
from collections import defaultdict, Counter

csv.field_size_limit(10000000)
path = "sapori_shopify_import.csv"
rows = []
with open(path, newline='', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    for r in reader:
        rows.append(r)

# group by type
by_type = defaultdict(list)
for r in rows:
    by_type[r['Type'].strip()].append(r)

# image url sample
print("=== IMAGE URL SAMPLES ===")
for r in rows[:5]:
    print(" ", r['Image Src'][:120])

# weights
grams = [int(r['Variant Grams']) for r in rows if r['Variant Grams'].strip().isdigit()]
nonzero = [g for g in grams if g > 0]
print("\n=== WEIGHTS ===")
print("rows with grams:", len(grams), "nonzero:", len(nonzero))
if nonzero:
    print("min:", min(nonzero), "max:", max(nonzero))

# inventory
inv = [r['Variant Inventory Qty'] for r in rows if r['Variant Inventory Qty'].strip()]
print("\n=== INVENTORY rows with qty:", len(inv), "sample:", inv[:10])

# compare at price (promos)
promos = [r for r in rows if r['Variant Compare At Price'].strip()]
print("PRODUCTS WITH COMPARE-AT (promo):", len(promos))

# SEO fields
seo_t = sum(1 for r in rows if r['SEO Title'].strip())
seo_d = sum(1 for r in rows if r['SEO Description'].strip())
print("\nSEO Titles:", seo_t, "SEO Desc:", seo_d)

# tags universe
tags = Counter()
for r in rows:
    for t in r['Tags'].split(','):
        t = t.strip()
        if t:
            tags[t] += 1
print("\n=== ALL TAGS ===")
for k, v in tags.most_common(40):
    print(f"  {v:4d}  {k}")

# one sample per type
print("\n\n===== ONE SAMPLE PER CATEGORY =====")
for t, items in by_type.items():
    m = items[0]
    print(f"\n--- {t} ({len(items)} products) ---")
    print("Title:", m['Title'])
    print("Price:", m['Variant Price'], "| Compare:", m['Variant Compare At Price'], "| Grams:", m['Variant Grams'])
    print("Handle:", m['Handle'])
    print("Image:", m['Image Src'][:100])
    body = m['Body (HTML)'].replace('\n',' ').replace('\r',' ')
    print("Body:", body[:250])
