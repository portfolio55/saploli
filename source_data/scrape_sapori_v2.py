#!/usr/bin/env python3
"""
Scraper complet pour saporidelbelice.com
Les produits sont sous /acquista-online/
"""
import requests
from bs4 import BeautifulSoup
import json
import time
import re
from collections import Counter

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept-Language": "it-IT,it;q=0.9",
}

CATEGORIES = [
    {"name": "Vini, Birre e Liquori", "url": "https://saporidelbelice.com/prodotti/vini-birre-e-liquori/"},
    {"name": "Olio di Oliva", "url": "https://saporidelbelice.com/prodotti/olio-extravergine-di-oliva-siciliano/"},
    {"name": "Gastronomia", "url": "https://saporidelbelice.com/prodotti/gastronomia/"},
    {"name": "Dolci e Marmellate", "url": "https://saporidelbelice.com/prodotti/dolci-marmellate-e-confetture/"},
    {"name": "Forno Pasta e Farine", "url": "https://saporidelbelice.com/prodotti/forno-pasta-e-farine/"},
    {"name": "Formaggi e Salumi", "url": "https://saporidelbelice.com/prodotti/formaggi-e-salumi/"},
    {"name": "Artigianato Locale", "url": "https://saporidelbelice.com/prodotti/artigianato-locale/"},
    {"name": "Offerta", "url": "https://saporidelbelice.com/offerte-speciali/"},
    {"name": "Confezioni Regalo", "url": "https://saporidelbelice.com/prodotti/confezioni-regalo/"},
]

def get_page(url, retries=3):
    for i in range(retries):
        try:
            r = requests.get(url, headers=HEADERS, timeout=20)
            r.raise_for_status()
            return r.text
        except Exception as e:
            print(f"  ERR {url}: {e}", flush=True)
            time.sleep(3)
    return None

def get_product_urls(cat_url):
    urls = set()
    page = 1
    while True:
        url = cat_url if page == 1 else f"{cat_url}page/{page}/"
        print(f"  page {page}: {url}", flush=True)
        html = get_page(url)
        if not html:
            break
        soup = BeautifulSoup(html, "html.parser")
        found = set()
        for a in soup.select("a[href]"):
            href = a.get("href", "")
            if "/acquista-online/" in href and href.count("/") >= 5 and not href.endswith("/acquista-online/"):
                found.add(href.split("?")[0].rstrip("/") + "/")
        if not found:
            break
        urls.update(found)
        print(f"  {len(found)} produits (total: {len(urls)})", flush=True)
        if not soup.select_one("a.next.page-numbers"):
            break
        page += 1
        time.sleep(1)
    return list(urls)

def scrape_product(url):
    html = get_page(url)
    if not html:
        return None
    soup = BeautifulSoup(html, "html.parser")

    # Nom
    name = ""
    for sel in ["h1.product_title", "h1.entry-title", "h1"]:
        el = soup.select_one(sel)
        if el:
            name = el.get_text(strip=True)
            break
    if not name:
        return None

    # Prix
    price = ""
    ins_el = soup.select_one("p.price ins .woocommerce-Price-amount bdi")
    reg_el = soup.select_one("p.price .woocommerce-Price-amount bdi")
    raw = (ins_el or reg_el)
    if raw:
        pt = re.sub(r'[^\d,.]', '', raw.get_text(strip=True)).replace(",", ".")
        try:
            price = str(round(float(pt), 2))
        except:
            price = pt

    # Prix barré
    compare_price = ""
    del_el = soup.select_one("p.price del .woocommerce-Price-amount bdi")
    if del_el:
        pt = re.sub(r'[^\d,.]', '', del_el.get_text(strip=True)).replace(",", ".")
        try:
            compare_price = str(round(float(pt), 2))
        except:
            compare_price = pt

    # Description
    desc_parts = []
    for sel in ["div.woocommerce-product-details__short-description", "#tab-description"]:
        el = soup.select_one(sel)
        if el:
            t = el.get_text(separator="\n", strip=True)
            if t and t not in desc_parts:
                desc_parts.append(t)
    description = "\n\n".join(desc_parts)

    # Images
    images = []
    for img in soup.select("div.woocommerce-product-gallery__image img"):
        src = img.get("data-large_image") or img.get("data-src") or img.get("src", "")
        if src and "placeholder" not in src and src not in images:
            images.append(src)
    if not images:
        for img in soup.select(".product img"):
            src = img.get("src", "")
            if src and "placeholder" not in src:
                images.append(src)
                break

    # SKU
    sku_el = soup.select_one("span.sku")
    sku = sku_el.get_text(strip=True) if sku_el else ""

    # Catégories
    categories = [a.get_text(strip=True) for a in soup.select("span.posted_in a")]
    tags = [a.get_text(strip=True) for a in soup.select("span.tagged_as a")]

    # Stock
    in_stock = not bool(soup.select_one("p.stock.out-of-stock"))

    return {
        "name": name,
        "price": price,
        "compare_price": compare_price,
        "description": description,
        "images": images[:5],
        "sku": sku,
        "categories": categories,
        "tags": tags,
        "in_stock": in_stock,
        "url": url,
    }

def main():
    all_urls = {}

    print("=== PHASE 1: URLs produits ===", flush=True)
    for cat in CATEGORIES:
        print(f"\n[CAT] {cat['name']}", flush=True)
        urls = get_product_urls(cat["url"])
        print(f"  => {len(urls)} URLs", flush=True)
        for u in urls:
            if u not in all_urls:
                all_urls[u] = cat["name"]

    print(f"\nTOTAL URLs: {len(all_urls)}", flush=True)
    with open("/home/ubuntu/sapori_product_urls.json", "w") as f:
        json.dump(all_urls, f, ensure_ascii=False, indent=2)

    print("\n=== PHASE 2: Scraping produits ===", flush=True)
    products = []
    failed = []
    for i, (url, cat) in enumerate(all_urls.items(), 1):
        print(f"[{i}/{len(all_urls)}] {url}", flush=True)
        p = scrape_product(url)
        if p:
            p["shopify_collection"] = cat
            products.append(p)
            print(f"  OK: {p['name']} — {p['price']}€ — {len(p['images'])} img", flush=True)
        else:
            failed.append(url)
            print(f"  FAIL", flush=True)
        time.sleep(0.4)

    with open("/home/ubuntu/sapori_all_products.json", "w", encoding="utf-8") as f:
        json.dump(products, f, ensure_ascii=False, indent=2)

    print(f"\n=== RÉSULTAT ===", flush=True)
    print(f"Produits: {len(products)} / Échecs: {len(failed)}", flush=True)
    for cat, n in Counter(p["shopify_collection"] for p in products).most_common():
        print(f"  {cat}: {n}", flush=True)

if __name__ == "__main__":
    main()
