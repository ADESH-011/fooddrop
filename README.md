# FoodDrop

> A dark-mode, offline-ready food discovery and ordering experience built with pure **HTML5, CSS3, and vanilla JavaScript**.

**Live Demo (GitHub Pages):** [https://adesh-011.github.io/fooddrop/](https://adesh-011.github.io/fooddrop/)

---

## Previews

![FoodDrop Hero and Live Search](assets/preview/hero.png)

| Balanced Pizza Row & Favorites | Street Food Lineup | Indo-Chinese Lineup |
| :---: | :---: | :---: |
| ![Pizza Row](assets/preview/menu-pizza.png) | ![Street Food](assets/preview/street-food.png) | ![Indo-Chinese](assets/preview/indo-chinese.png) |

---

## Key Features

- **51 Curated Dishes Across 14 Cuisines** — Every single cuisine tab is balanced into crisp 3-column desktop rows (`17 × 3`):
  - *Biryani (3)*, *Indian (9)*, *Mughlai (3)*, *South Indian (3)*, *Street Food (6)*, *Indo-Chinese (3)*, *Thai & Asian (3)*, *Italian (3)*, *Mexican (3)*, *Pizza (3)*, *Burger (3)*, *Sushi (3)*, *Dessert (3)*, and *Chai & Coffee (3)*.
- **100% Offline Local Assets** — All **56** optimized photos (`hero`, **4 distinct spotlight cards**, and **51 dish cards**) live locally inside `assets/dishes/` with uniform moody editorial vignette grading and persistent DOM card caching (zero image re-fetches or flicker when filtering).
- **Compact Single-Row Toolbar** — Horizontally scrollable cuisine pills with a subtle right-edge fade mask, **Favorites** count pill, **Veg only** toggle, **Sort** dropdown (*Recommended, Top Rated, Fastest Delivery, Price*), and live search suggestions.
- **Dish Quick-View & Add-ons Modal** — Click any dish card to inspect spice level (`Mild` / `Medium` / `Fiery`), prep time, portion sizes, and cuisine-specific add-ons before adding to your cart.
- **Smart Cart Drawer & Checkout** — `₹599` free-delivery progress bar, **FoodDrop Gold** toggle (instant free delivery), **`GOLD30`** promo code (`30%` off up to `₹150`), **UPI / Card / Cash on Delivery** selector, and a **sticky mobile cart bar** on phone viewports.
- **Live 4-Step Order Tracker** — Animated progress stepper (*Order Confirmed → Kitchen Preparing → Rider Picked Up → Delivered*) with an instant advance option for demo walkthroughs.
- **Dedicated `login.html` with Remember Me & Order History** — Split-screen dark editorial login/signup page with salted **SHA-256** client-side password hashing, persistent **Remember me** welcome-back banner, per-user **Favorites**, and **Order History with one-click Reorder**.
- **Accessible & Responsive** — Inline SVG icons throughout, semantic landmarks, `:focus-visible` outlines, `Escape`-key overlay closing, and `prefers-reduced-motion` support across desktop and mobile.

---

## Project Structure

```text
fooddrop/
├── index.html          # Main storefront (Explore → Gold → About → App → Footer)
├── login.html          # Dedicated Login / Sign up page + Account & Order History
├── Style.css           # Design tokens, dark theme, grid, modals, tracker & responsive rules
├── script.js           # 51-dish catalog, DOM cache, quick-view, favorites, cart & tracker
├── login.js            # Local accounts, salted SHA-256 auth, remember-me & reorder
├── assets/
│   ├── dishes/         # 56 optimized offline food photographs (hero, spotlights, dishes)
│   └── preview/        # README preview screenshots
├── .nojekyll           # Serves assets directly on GitHub Pages
├── robots.txt
└── sitemap.xml
```

---

## Run Locally

No build step or dependencies required — serve the folder with any static server:

```bash
npx serve .
# or open index.html with VS Code Live Server
```

> **Note:** Demo accounts, favorites, cart items, promo codes, and orders run strictly inside your browser's `localStorage` / `sessionStorage`. No real payments are charged and no personal data leaves your device.

---

## Author

Built by **ADESH SRIVASTAVA**

- **GitHub:** [@ADESH-011](https://github.com/ADESH-011)
- **LinkedIn:** [Adesh Srivastava](https://www.linkedin.com/in/adesh-srivastava-706278411?utm_source=share_via&utm_content=profile&utm_medium=member_android)

<sub>Educational & portfolio showcase. Not affiliated with any commercial food delivery company.</sub>
