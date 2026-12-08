# Fatima Noor Traders — Online Store

Single-file static ecommerce website (`index.html`, embedded CSS/JS/product data).
No build step: deploy the folder as-is to Cloudflare Pages (or any static host),
and keep it in a Git repository so the live site can be checked against the repo.

## Catalog

- Source: public Daraz listings extracted read-only on 8 Dec 2026. After
  duplicate removal and Waqas's instruction to remove the second shop from the
  website, the catalog contains 61 Fatima Noor Traders products only.
- Website price rule: **Daraz displayed price + Rs 200** for every product.
  Only the website price is shown on the site.
- Categories inferred from product titles: Electronics & Gadgets (13), Health & Wellness (12), Kitchen & Dining (10), Beauty & Personal Care (11), Home & Living (11), Auto & Outdoor (2), Baby & Kids (2).
- Sold/ratings shown only where the Daraz listing displayed them.
- Three main-image URLs were corrected by hand (product IDs 895872723,
  933075791, 895882353); other images are the Daraz listing main images.

## Store Assistant

- English on-site assistant bot answers product, price, category, ordering,
  delivery/payment guidance, and contact questions from the embedded catalog.
  It can add matched products to the cart and hands detailed confirmation to
  WhatsApp. It does not invent delivery, payment, return, warranty, or stock
  promises.

## Ordering

- Cart + checkout form (name, phone, city, address) sends the order to
  WhatsApp **03212151336** (`wa.me/923212151336`).
- The site makes no delivery-time, delivery-charge, COD, returns, warranty,
  open-parcel, stock, or customer-count claims. It states that order, payment,
  and delivery details will be confirmed on WhatsApp.

## Data uncertainty

- Daraz listing pages show one displayed price per product; variant-dependent
  pricing (if any) was not shown on the listing pages, so the website price is
  based on that single displayed price + Rs 200.
- Stock/availability quantities were not shown on the listings.
- Prices and availability can change on Daraz; re-extract the catalog and
  rebuild before relying on the site long-term.

## Local check

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

## Language, reviews, and payment

- Header language selector: English (default) / Roman Urdu for website UI and
  Store Assistant. Product titles remain as listed on Daraz.
- Customer reviews: each product modal has 1–5 star rating, name, and comment
  (good/bad). Reviews are shared for all visitors through
  `https://fatima-noor-reviews.pclwaqas786.workers.dev` backed by Cloudflare D1
  database `fatima-noor-reviews`; average stars show on product cards/modal.
  One review per visitor/product/day; links in comments are rejected.
- Payment methods shown and selectable at checkout: COD (Cash on Delivery),
  Bank Transfer, Easypaisa, JazzCash. Selected method is included in the
  WhatsApp order; account details are confirmed on WhatsApp (not published).
