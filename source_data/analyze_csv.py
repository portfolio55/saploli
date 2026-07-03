import csv
from collections import defaultdict, Counter

path = "sapori_shopify_import.csv"

rows = []
with open(path, newline='', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    for r in reader:
        rows.append(r)

print("TOTAL ROWS:", len(rows))

# Unique products by Handle
handles = defaultdict(list)
for r in rows:
    handles[r['Handle']].append(r)

print("UNIQUE PRODUCTS (handles):", len(handles))

# Products with a Title (main rows)
products = {h: rs for h, rs in handles.items() if any(rr['Title'].strip() for rr in rs)}
print("PRODUCTS WITH TITLE:", len(products))

# Categories / Types / Vendors
types = Counter()
cats = Counter()
vendors = Counter()
published = Counter()
status = Counter()
for h, rs in handles.items():
    main = rs[0]
    types[main.get('Type','').strip()] += 1
    cats[main.get('Product Category','').strip()] += 1
    vendors[main.get('Vendor','').strip()] += 1
    published[main.get('Published','').strip()] += 1
    status[main.get('Status','').strip()] += 1

print("\n=== TOP TYPES ===")
for k, v in types.most_common(40):
    print(f"  {v:4d}  {k}")

print("\n=== STATUS ===", dict(status))
print("=== PUBLISHED ===", dict(published))
print("=== VENDORS (top 15) ===")
for k, v in vendors.most_common(15):
    print(f"  {v:4d}  {k}")

# Variant analysis
opt_names = Counter()
for h, rs in handles.items():
    main = rs[0]
    o1 = main.get('Option1 Name','').strip()
    if o1 and o1.lower() != 'title':
        opt_names[o1] += 1

print("\n=== OPTION1 NAMES (variants) ===")
for k, v in opt_names.most_common(20):
    print(f"  {v:4d}  {k}")

# Price stats
prices = []
for h, rs in handles.items():
    for rr in rs:
        p = rr.get('Variant Price','').strip()
        if p:
            try:
                prices.append(float(p))
            except:
                pass
if prices:
    print("\n=== PRICE STATS (EUR) ===")
    print("  min:", min(prices), "max:", max(prices), "avg:", round(sum(prices)/len(prices),2))

# Tags sample
print("\n=== SAMPLE PRODUCT (first with title) ===")
for h, rs in products.items():
    main = rs[0]
    print("Handle:", h)
    print("Title:", main['Title'])
    print("Type:", main['Type'])
    print("Tags:", main['Tags'][:200])
    print("Price:", main['Variant Price'])
    print("Grams:", main['Variant Grams'])
    print("SKU:", main['Variant SKU'])
    print("Vendor:", main['Vendor'])
    print("Body sample:", (main['Body (HTML)'][:300]).replace('\n',' '))
    print("Variants count:", len(rs))
    print("Images:", sum(1 for rr in rs if rr.get('Image Src','').strip()))
    break

# Count total images
total_images = sum(1 for r in rows if r.get('Image Src','').strip())
print("\nTOTAL IMAGE ROWS:", total_images)
