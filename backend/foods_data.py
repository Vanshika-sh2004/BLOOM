import os

import requests

# Local food -> calories dataset (kcal per common serving).
# Used as an offline fallback and to guarantee good coverage of common
# Indian dishes, merged with live results from Open Food Facts.
#
# SSL note: this network intercepts HTTPS with a self-signed root cert.
# Set WHAPP_SSL_VERIFY=true (and optionally REQUESTS_CA_BUNDLE to your
# corporate CA .pem) to enable verification. It defaults to off so the
# app works out of the box in this environment.

FOODS = [
    {"name": "Apple (1 medium)", "calories": 95},
    {"name": "Banana (1 medium)", "calories": 105},
    {"name": "Orange (1 medium)", "calories": 62},
    {"name": "Grapes (1 cup)", "calories": 104},
    {"name": "Strawberries (1 cup)", "calories": 49},
    {"name": "Blueberries (1 cup)", "calories": 84},
    {"name": "Mango (1 cup)", "calories": 99},
    {"name": "Watermelon (1 cup)", "calories": 46},
    {"name": "Papaya (1 cup)", "calories": 62},
    {"name": "Pomegranate (1/2 cup)", "calories": 72},
    {"name": "Avocado (1/2)", "calories": 120},
    {"name": "Boiled Egg (1 large)", "calories": 78},
    {"name": "Scrambled Eggs (2)", "calories": 180},
    {"name": "Omelette (2 eggs)", "calories": 220},
    {"name": "Milk (1 cup)", "calories": 122},
    {"name": "Greek Yogurt (1 cup)", "calories": 100},
    {"name": "Curd / Yogurt (1 cup)", "calories": 98},
    {"name": "Paneer (100g)", "calories": 265},
    {"name": "Cheese Slice (1)", "calories": 70},
    {"name": "Butter (1 tbsp)", "calories": 102},
    {"name": "White Rice (1 cup cooked)", "calories": 205},
    {"name": "Brown Rice (1 cup cooked)", "calories": 216},
    {"name": "Roti / Chapati (1)", "calories": 104},
    {"name": "Naan (1)", "calories": 262},
    {"name": "Bread Slice (1)", "calories": 79},
    {"name": "Brown Bread Slice (1)", "calories": 69},
    {"name": "Oats (1 cup cooked)", "calories": 154},
    {"name": "Cornflakes (1 cup)", "calories": 100},
    {"name": "Poha (1 cup)", "calories": 250},
    {"name": "Upma (1 cup)", "calories": 250},
    {"name": "Idli (2)", "calories": 116},
    {"name": "Dosa (1 plain)", "calories": 133},
    {"name": "Masala Dosa (1)", "calories": 250},
    {"name": "Paratha (1)", "calories": 210},
    {"name": "Dal / Lentils (1 cup)", "calories": 198},
    {"name": "Rajma (1 cup)", "calories": 225},
    {"name": "Chole / Chickpeas (1 cup)", "calories": 269},
    {"name": "Chicken Breast (100g)", "calories": 165},
    {"name": "Chicken Curry (1 cup)", "calories": 243},
    {"name": "Fish (100g grilled)", "calories": 136},
    {"name": "Mutton (100g)", "calories": 294},
    {"name": "Prawns (100g)", "calories": 99},
    {"name": "Tofu (100g)", "calories": 76},
    {"name": "Soybean (1 cup)", "calories": 298},
    {"name": "Almonds (10)", "calories": 69},
    {"name": "Walnuts (5 halves)", "calories": 65},
    {"name": "Peanuts (1/4 cup)", "calories": 207},
    {"name": "Cashews (10)", "calories": 98},
    {"name": "Peanut Butter (1 tbsp)", "calories": 94},
    {"name": "Broccoli (1 cup)", "calories": 55},
    {"name": "Spinach (1 cup cooked)", "calories": 41},
    {"name": "Carrot (1 medium)", "calories": 25},
    {"name": "Cucumber (1 cup)", "calories": 16},
    {"name": "Tomato (1 medium)", "calories": 22},
    {"name": "Potato (1 medium boiled)", "calories": 130},
    {"name": "Sweet Potato (1 medium)", "calories": 112},
    {"name": "Mixed Veg Salad (1 bowl)", "calories": 80},
    {"name": "Vegetable Curry (1 cup)", "calories": 150},
    {"name": "Palak Paneer (1 cup)", "calories": 280},
    {"name": "Butter Chicken (1 cup)", "calories": 320},
    {"name": "Biryani Veg (1 cup)", "calories": 290},
    {"name": "Biryani Chicken (1 cup)", "calories": 350},
    {"name": "Samosa (1)", "calories": 262},
    {"name": "Pakora (4)", "calories": 175},
    {"name": "Pizza Slice (1)", "calories": 285},
    {"name": "Burger (1)", "calories": 354},
    {"name": "French Fries (1 medium)", "calories": 365},
    {"name": "Pasta (1 cup cooked)", "calories": 220},
    {"name": "Maggi Noodles (1 pack)", "calories": 350},
    {"name": "Sandwich Veg (1)", "calories": 250},
    {"name": "Coffee with Milk & Sugar (1 cup)", "calories": 60},
    {"name": "Tea with Milk & Sugar (1 cup)", "calories": 50},
    {"name": "Green Tea (1 cup)", "calories": 2},
    {"name": "Orange Juice (1 cup)", "calories": 112},
    {"name": "Coconut Water (1 cup)", "calories": 46},
    {"name": "Soft Drink (1 can)", "calories": 140},
    {"name": "Dark Chocolate (1 square)", "calories": 60},
    {"name": "Ice Cream (1 scoop)", "calories": 137},
    {"name": "Gulab Jamun (1)", "calories": 150},
    {"name": "Rasgulla (1)", "calories": 106},
    {"name": "Biscuit / Cookie (1)", "calories": 50},
    {"name": "Honey (1 tbsp)", "calories": 64},
]


OFF_URL = "https://world.openfoodfacts.org/cgi/search.pl"


def _ssl_verify():
    ca_bundle = os.environ.get("REQUESTS_CA_BUNDLE")
    if ca_bundle:
        return ca_bundle
    return os.environ.get("WHAPP_SSL_VERIFY", "false").lower() == "true"


def _search_local(query, limit):
    if not query:
        return FOODS[:limit]
    return [f for f in FOODS if query in f["name"].lower()][:limit]


def _search_open_food_facts(query, limit):
    params = {
        "search_terms": query,
        "search_simple": 1,
        "action": "process",
        "json": 1,
        "page_size": limit,
        "fields": "product_name,nutriments",
    }
    headers = {"User-Agent": "BloomWomensHealth/1.0 (demo app)"}
    verify = _ssl_verify()
    if verify is False:
        # Suppress the noisy warning when SSL verification is intentionally off.
        requests.packages.urllib3.disable_warnings()  # type: ignore[attr-defined]
    resp = requests.get(
        OFF_URL, params=params, headers=headers, timeout=6, verify=verify
    )
    resp.raise_for_status()
    results = []
    for product in resp.json().get("products", []):
        name = (product.get("product_name") or "").strip()
        nutriments = product.get("nutriments") or {}
        kcal = nutriments.get("energy-kcal_serving") or nutriments.get(
            "energy-kcal_100g"
        )
        if not name or not kcal:
            continue
        results.append(
            {"name": name, "calories": int(round(float(kcal))), "source": "openfoodfacts"}
        )
    return results


def search_foods(query, limit=15):
    query = (query or "").strip().lower()

    local = _search_local(query, limit)
    for item in local:
        item.setdefault("source", "local")

    if not query:
        return local

    try:
        remote = _search_open_food_facts(query, limit)
    except Exception:
        # Network/SSL failure -> gracefully fall back to local dataset only.
        remote = []

    merged = list(local)
    seen = {item["name"].lower() for item in merged}
    for item in remote:
        key = item["name"].lower()
        if key not in seen:
            merged.append(item)
            seen.add(key)

    return merged[:limit]
