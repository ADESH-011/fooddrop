(() => {
    'use strict';

    // ===== CONSTANTS & CONFIG =====
    const STORAGE_KEYS = {
        cart: 'fooddrop_cart_v2',
        gold: 'fooddrop_gold_v2',
        city: 'fooddrop_city_v2',
        user: 'fooddrop_user_v2',
        promo: 'fooddrop_promo_v2',
        favorites: 'fooddrop_favorites_v1',
        orders: 'fooddrop_orders_v1',
    };

    const CITY_ETA_OFFSET = {
        'Delhi NCR': 0,
        Mumbai: 3,
        Bengaluru: -2,
    };

    const DELIVERY_FEE = 49;
    const FREE_DELIVERY_THRESHOLD = 599;
    const PROMO_CODE = 'GOLD30';
    const PROMO_RATE = 0.30;
    const PROMO_CAP = 150;
    const TAX_RATE = 0.05;

    const CUISINE_EXTRAS = {
        Biryani: {
            sizes: [
                { id: 'size-reg', label: 'Regular Handi (Serves 1)', price: 0 },
                { id: 'size-lrg', label: 'Large Family Handi (Serves 2)', price: 140 },
            ],
            addons: [
                { id: 'add-raita', label: 'Extra Burhani Raita', price: 39 },
                { id: 'add-salan', label: 'Mirchi Ka Salan', price: 45 },
                { id: 'add-gulab', label: 'Single Gulab Jamun', price: 49 },
            ],
        },
        Indian: {
            sizes: [
                { id: 'size-reg', label: 'Regular Portion', price: 0 },
                { id: 'size-lrg', label: 'Large Sharing Bowl', price: 120 },
            ],
            addons: [
                { id: 'add-naan', label: 'Butter Garlic Naan', price: 59 },
                { id: 'add-raita', label: 'Boondi Raita', price: 39 },
                { id: 'add-onion', label: 'Sirka Pickled Onions', price: 20 },
            ],
        },
        Mughlai: {
            sizes: [
                { id: 'size-reg', label: 'Regular Royal Bowl', price: 0 },
                { id: 'size-lrg', label: 'Large Dastarkhwan Portion', price: 140 },
            ],
            addons: [
                { id: 'add-rumali', label: 'Roomali Roti (2 pcs)', price: 49 },
                { id: 'add-mint', label: 'Extra Mint Chutney', price: 25 },
                { id: 'add-naan', label: 'Garlic Butter Naan', price: 59 },
            ],
        },
        'South Indian': {
            sizes: null,
            addons: [
                { id: 'add-ghee', label: 'Pure Cow Ghee Podi', price: 35 },
                { id: 'add-sambar', label: 'Extra Drumstick Sambar', price: 29 },
                { id: 'add-chutney', label: 'Coconut & Red Chutney', price: 25 },
            ],
        },
        'Street Food': {
            sizes: null,
            addons: [
                { id: 'add-chutney', label: 'Extra Mint & Tamarind Dip', price: 25 },
                { id: 'add-butter', label: 'Extra Amul Butter Top', price: 29 },
                { id: 'add-chai', label: 'Pair with Cutting Chai', price: 49 },
            ],
        },
        'Indo-Chinese': {
            sizes: [
                { id: 'size-reg', label: 'Regular Wok Box', price: 0 },
                { id: 'size-lrg', label: 'Jumbo Sharing Box', price: 110 },
            ],
            addons: [
                { id: 'add-chili-oil', label: 'House Crispy Chilli Oil', price: 29 },
                { id: 'add-kimchi', label: 'Pickled Garlic Slaw', price: 39 },
                { id: 'add-drink', label: 'Iced Lemon Peach Tea', price: 79 },
            ],
        },
        'Thai & Asian': {
            sizes: [
                { id: 'size-reg', label: 'Regular Bowl', price: 0 },
                { id: 'size-lrg', label: 'Large Bowl', price: 120 },
            ],
            addons: [
                { id: 'add-rice', label: 'Jasmine Steamed Rice', price: 69 },
                { id: 'add-chili-oil', label: 'Toasted Sesame Chilli Oil', price: 29 },
                { id: 'add-egg', label: 'Soft-Boiled Jammy Egg', price: 39 },
            ],
        },
        Italian: {
            sizes: [
                { id: 'size-reg', label: 'Classic Bowl', price: 0 },
                { id: 'size-lrg', label: 'Large Tray', price: 130 },
            ],
            addons: [
                { id: 'add-garlic-bread', label: 'Herb Garlic Bread (2 pcs)', price: 79 },
                { id: 'add-parmesan', label: 'Extra Shaved Parmesan', price: 49 },
                { id: 'add-olive', label: 'Chili Infused Olive Oil', price: 25 },
            ],
        },
        Mexican: {
            sizes: null,
            addons: [
                { id: 'add-guac', label: 'Fresh Chunky Guacamole', price: 69 },
                { id: 'add-jalapeno', label: 'Pickled Jalapenos', price: 29 },
                { id: 'add-sour', label: 'Lime Crema Dip', price: 39 },
            ],
        },
        Pizza: {
            sizes: [
                { id: 'size-reg', label: 'Medium 10" (6 slices)', price: 0 },
                { id: 'size-lrg', label: 'Large 12" (8 slices)', price: 120 },
            ],
            addons: [
                { id: 'add-cheese', label: 'Extra Burrata / Cheese', price: 79 },
                { id: 'add-garlic-dip', label: 'Roasted Garlic Dip', price: 35 },
                { id: 'add-honey', label: 'Hot Chili Honey Drizzle', price: 39 },
            ],
        },
        Burger: {
            sizes: null,
            addons: [
                { id: 'add-fries', label: 'Make it a Meal (+Fries)', price: 99 },
                { id: 'add-cheese', label: 'Extra Melted Cheddar', price: 39 },
                { id: 'add-aioli', label: 'Truffle Garlic Aioli Dip', price: 35 },
            ],
        },
        Sushi: {
            sizes: [
                { id: 'size-reg', label: 'Standard Box', price: 0 },
                { id: 'size-lrg', label: 'Party Platter (+4 pcs)', price: 180 },
            ],
            addons: [
                { id: 'add-wasabi', label: 'Extra Wasabi & Ginger', price: 29 },
                { id: 'add-edamame', label: 'Salted Edamame Side', price: 99 },
                { id: 'add-spicy-mayo', label: 'Spicy Sriracha Mayo', price: 35 },
            ],
        },
        Dessert: {
            sizes: null,
            addons: [
                { id: 'add-rabri', label: 'Extra Saffron Rabri', price: 49 },
                { id: 'add-pistachio', label: 'Roasted Pistachio Crunch', price: 29 },
            ],
        },
        'Chai & Coffee': {
            sizes: [
                { id: 'size-reg', label: 'Regular Cup', price: 0 },
                { id: 'size-lrg', label: 'Large Mug', price: 50 },
            ],
            addons: [
                { id: 'add-shot', label: 'Extra Espresso / Cardamom', price: 49 },
                { id: 'add-bun', label: 'Butter Bun Maska', price: 59 },
            ],
        },
    };

    const MENU_ITEMS = [
        // ===== BIRYANI (3) =====
        { id: 'biryani-hyderabadi', name: 'Hyderabadi Chicken Dum Biryani', restaurant: 'Biryani Blues', cuisine: 'Biryani', price: 349, rating: 4.9, etaMin: 32, veg: false, spice: 'Medium', desc: 'Long-grain saffron basmati sealed with spiced chicken, caramelized onions, and burhani raita.', img: 'assets/dishes/hyderabadi-biryani.jpg' },
        { id: 'biryani-lucknowi-mutton', name: 'Lucknowi Mutton Dum Biryani', restaurant: 'Dastarkhwan Royal', cuisine: 'Biryani', price: 449, rating: 4.9, etaMin: 34, veg: false, spice: 'Medium', desc: 'Slow-braised bone-in mutton layered with kewra-scented basmati, saffron milk, and fried onions.', img: 'assets/dishes/lucknowi-mutton-biryani.jpg' },
        { id: 'biryani-subz-awadhi', name: 'Awadhi Subz Dum Biryani', restaurant: 'Nawab Handi', cuisine: 'Biryani', price: 299, rating: 4.8, etaMin: 29, veg: true, spice: 'Medium', desc: 'Fragrant saffron basmati layered with spiced seasonal vegetables, sweet peas, and fresh coriander.', img: 'assets/dishes/awadhi-subz-biryani.jpg' },

        // ===== INDIAN (9) =====
        { id: 'indian-butter-chicken', name: 'Old Delhi Butter Chicken', restaurant: 'Daryaganj Kitchen', cuisine: 'Indian', price: 379, rating: 4.9, etaMin: 28, veg: false, spice: 'Mild', desc: 'Charred tandoori chicken simmered in smoked tomato-butter gravy finished with cream and kasuri methi.', img: 'assets/dishes/butter-chicken.jpg' },
        { id: 'indian-paneer-thali', name: 'Royal Paneer Makhani', restaurant: 'Saffron & Tandoor', cuisine: 'Indian', price: 329, rating: 4.8, etaMin: 30, veg: true, spice: 'Mild', desc: 'Charred cottage cheese simmered in velvet tomato gravy with garlic naan and jeera pulao.', img: 'assets/dishes/paneer-makhani.jpg' },
        { id: 'indian-dal-makhani', name: 'Dal Makhani & Garlic Naan', restaurant: 'Pind Heritage', cuisine: 'Indian', price: 289, rating: 4.9, etaMin: 26, veg: true, spice: 'Mild', desc: '24-hour slow-simmered black urad lentils finished with white butter, cream, and flaky tandoori naan.', img: 'assets/dishes/dal-makhani.jpg' },
        { id: 'indian-amritsari-kulcha', name: 'Amritsari Kulcha & Chana', restaurant: 'Kesar Da Dhaba', cuisine: 'Indian', price: 229, rating: 4.9, etaMin: 22, veg: true, spice: 'Medium', desc: 'Crisp ghee-brushed tandoor potato kulcha served with dark pindi chana, pickled onions, and mint chutney.', img: 'assets/dishes/amritsari-kulcha.jpg' },
        { id: 'indian-dal-baati-churma', name: 'Rajasthani Dal Baati Churma', restaurant: 'Chokhi Rasoi', cuisine: 'Indian', price: 319, rating: 4.8, etaMin: 28, veg: true, spice: 'Medium', desc: 'Ghee-dipped roasted wheat baatis paired with tempered panchmel dal and sweet almond-pistachio churma.', img: 'assets/dishes/dal-baati-churma.jpg' },
        { id: 'indian-malabar-prawn-moilee', name: 'Malabar Prawn Moilee', restaurant: 'Cochin Coast', cuisine: 'Indian', price: 429, rating: 4.8, etaMin: 27, veg: false, spice: 'Mild', desc: 'Coastal tiger prawns simmered gently in golden coconut milk, curry leaves, ginger, and lacy appam.', img: 'assets/dishes/malabar-prawn-moilee.jpg' },
        { id: 'indian-chole-bhature', name: 'Punjabi Chole Bhature', restaurant: 'Amritsari Haveli', cuisine: 'Indian', price: 219, rating: 4.8, etaMin: 22, veg: true, spice: 'Fiery', desc: 'Tangy slow-cooked chickpea masala paired with puffed golden bhature, green chili, and pickled onions.', img: 'assets/dishes/chole-bhature.jpg' },
        { id: 'indian-masala-dosa', name: 'Classic Masala Dosa', restaurant: 'Dakshin Express', cuisine: 'Indian', price: 199, rating: 4.9, etaMin: 20, veg: true, spice: 'Medium', desc: 'Golden fermented rice-lentil crepe stuffed with spiced potato masala, sambar, and three chutneys.', img: 'assets/dishes/masala-dosa.jpg' },
        { id: 'indian-tandoori-tikka', name: 'Tandoori Chicken Tikka', restaurant: 'Kebab Republic', cuisine: 'Indian', price: 349, rating: 4.8, etaMin: 25, veg: false, spice: 'Fiery', desc: 'Charcoal-roasted yogurt-marinated chicken plated with sharp mint chutney and laccha onion rings.', img: 'assets/dishes/tandoori-tikka.jpg' },

        // ===== MUGHLAI (3) =====
        { id: 'mughlai-charcoal-kebab', name: 'Mughlai Charcoal Kebab Skewers', restaurant: 'Dastarkhwan Royal', cuisine: 'Mughlai', price: 369, rating: 4.9, etaMin: 27, veg: false, spice: 'Medium', desc: 'Smoky spiced skewers seared over glowing coals, brushed with saffron butter and green chili chutney.', img: 'assets/dishes/charcoal-kebab.jpg' },
        { id: 'mughlai-rogan-josh', name: 'Kashmiri Rogan Josh & Naan', restaurant: 'Shahi Kitchen', cuisine: 'Mughlai', price: 429, rating: 4.9, etaMin: 31, veg: false, spice: 'Fiery', desc: 'Aromatic braised lamb simmered in Kashmiri red chili gravy with charred garlic butter naan.', img: 'assets/dishes/rogan-josh.jpg' },
        { id: 'mughlai-shahi-paneer', name: 'Shahi Paneer Korma', restaurant: 'Awadh Darbar', cuisine: 'Mughlai', price: 339, rating: 4.9, etaMin: 26, veg: true, spice: 'Mild', desc: 'Soft paneer cubes steeped in silky cashew-saffron gravy served with fragrant jeera rice and roti.', img: 'assets/dishes/shahi-paneer.jpg' },

        // ===== SOUTH INDIAN (3) =====
        { id: 'south-idli-chutney', name: 'Steamed Idli & Coconut Chutney', restaurant: 'Dakshin Express', cuisine: 'South Indian', price: 139, rating: 4.8, etaMin: 16, veg: true, spice: 'Mild', desc: 'Pillow-soft fermented rice cakes served on banana leaf with tempered coconut chutney and curry leaves.', img: 'assets/dishes/idli-chutney.jpg' },
        { id: 'south-medu-vada', name: 'Idli & Crispy Medu Vada', restaurant: 'Madras Tiffin Co.', cuisine: 'South Indian', price: 169, rating: 4.9, etaMin: 18, veg: true, spice: 'Medium', desc: 'Golden lentil doughnut vada paired with fluffy idli, piping drumstick sambar, and three chutneys.', img: 'assets/dishes/medu-vada.jpg' },
        { id: 'south-button-idli-coffee', name: 'Button Idli & Filter Coffee', restaurant: 'Kumbakonam Cafe', cuisine: 'South Indian', price: 179, rating: 4.9, etaMin: 17, veg: true, spice: 'Mild', desc: 'Mini ghee-kissed button idlis with spiced tomato chutney, sambar, and frothy brass filter coffee.', img: 'assets/dishes/button-idli-coffee.jpg' },

        // ===== STREET FOOD (6) =====
        { id: 'street-pav-bhaji', name: 'Mumbai Pav Bhaji', restaurant: 'Chowpatty Cart', cuisine: 'Street Food', price: 189, rating: 4.9, etaMin: 19, veg: true, spice: 'Medium', desc: 'Spiced mashed vegetable bhaji crowned with butter, lemon, and red onions beside toasted ladi pav.', img: 'assets/dishes/pav-bhaji.jpg' },
        { id: 'street-vada-pav', name: 'Mumbai Vada Pav', restaurant: 'Dadar Express', cuisine: 'Street Food', price: 99, rating: 4.8, etaMin: 14, veg: true, spice: 'Fiery', desc: 'Golden batata vada inside buttered ladi pav with fiery dry garlic chutney, mint sauce, and fried chili.', img: 'assets/dishes/mumbai-vada-pav.jpg' },
        { id: 'street-kathi-roll', name: 'Kolkata Kathi Chicken Roll', restaurant: 'Park Street Rolls', cuisine: 'Street Food', price: 219, rating: 4.9, etaMin: 19, veg: false, spice: 'Medium', desc: 'Flaky egg-layered paratha rolled with smoky chicken tikka, red onions, cilantro, and green chutney.', img: 'assets/dishes/kolkata-kathi-roll.jpg' },
        { id: 'street-chicken-momos', name: 'Darjeeling Chicken Momos', restaurant: 'Himalayan Steamer', cuisine: 'Street Food', price: 179, rating: 4.9, etaMin: 18, veg: false, spice: 'Fiery', desc: 'Eight delicate hand-pleated steamed chicken dumplings with fiery tomato-garlic chili chutney.', img: 'assets/dishes/darjeeling-chicken-momos.jpg' },
        { id: 'street-samosa-duo', name: 'Punjabi Samosa Duo', restaurant: 'Chai & Samosa Co.', cuisine: 'Street Food', price: 119, rating: 4.8, etaMin: 15, veg: true, spice: 'Medium', desc: 'Flaky golden pastry stuffed with spiced potato and peas, served with mint and tamarind chutneys.', img: 'assets/dishes/samosa-duo.jpg' },
        { id: 'street-pani-puri', name: 'Classic Pani Puri', restaurant: 'Galli Chaat House', cuisine: 'Street Food', price: 149, rating: 4.7, etaMin: 14, veg: true, spice: 'Fiery', desc: 'Twelve hollow semolina puris with spiced potato-chickpea filling, chilled mint water, and sweet chutney.', img: 'assets/dishes/pani-puri.jpg' },

        // ===== INDO-CHINESE (3) =====
        { id: 'chinese-hakka-noodles', name: 'Veg Hakka Noodles', restaurant: 'Wok & Flame', cuisine: 'Indo-Chinese', price: 229, rating: 4.8, etaMin: 20, veg: true, spice: 'Medium', desc: 'Smoky wok-tossed noodles with crisp carrots, bell peppers, scallions, and toasted garlic soy.', img: 'assets/dishes/hakka-noodles.jpg' },
        { id: 'chinese-dimsum-platter', name: 'Crispy Chilli Dimsum Platter', restaurant: 'Dragon Bowl', cuisine: 'Indo-Chinese', price: 249, rating: 4.8, etaMin: 22, veg: true, spice: 'Fiery', desc: 'Assorted pan-seared, steamed, and crispy golden vegetable dumplings with fiery chili dip.', img: 'assets/dishes/dimsum-platter.jpg' },
        { id: 'chinese-chilli-chicken', name: 'Chilli Chicken Dry', restaurant: 'Red Lantern Wok', cuisine: 'Indo-Chinese', price: 299, rating: 4.9, etaMin: 23, veg: false, spice: 'Fiery', desc: 'Crispy wok-tossed chicken glazed in spicy garlic-chili sauce with charred peppers and spring onions.', img: 'assets/dishes/chilli-chicken-dry.jpg' },

        // ===== THAI & ASIAN (3) =====
        { id: 'thai-pad-thai', name: 'Classic Prawn Pad Thai', restaurant: 'Bangkok Street', cuisine: 'Thai & Asian', price: 319, rating: 4.8, etaMin: 24, veg: false, spice: 'Medium', desc: 'Wok-fired flat rice noodles tossed in sweet-tangy tamarind glaze with crunchy bean sprouts and chives.', img: 'assets/dishes/pad-thai.jpg' },
        { id: 'thai-red-curry', name: 'Thai Red Curry & Basil', restaurant: 'Siam Kitchen', cuisine: 'Thai & Asian', price: 349, rating: 4.9, etaMin: 26, veg: true, spice: 'Fiery', desc: 'Fragrant lemongrass coconut curry simmered with crisp vegetables, dried red chilies, and sweet basil.', img: 'assets/dishes/thai-red-curry.jpg' },
        { id: 'thai-tonkotsu-ramen', name: 'Tonkotsu Ramen Bowl', restaurant: 'Kyoto Noodle Bar', cuisine: 'Thai & Asian', price: 389, rating: 4.9, etaMin: 28, veg: false, spice: 'Medium', desc: 'Rich slow-simmered savory broth with springy ramen noodles, soft-boiled egg, bok choy, and narutomaki.', img: 'assets/dishes/tonkotsu-ramen.jpg' },

        // ===== ITALIAN (3) =====
        { id: 'italian-penne-arrabbiata', name: 'Penne Arrabbiata', restaurant: 'Toscana Oven', cuisine: 'Italian', price: 319, rating: 4.8, etaMin: 24, veg: true, spice: 'Fiery', desc: 'Al dente penne coated in spicy garlic-chili San Marzano tomato sauce, crispy basil, and olive oil.', img: 'assets/dishes/penne-arrabbiata.jpg' },
        { id: 'italian-penne-alfredo', name: 'Creamy Penne Alfredo', restaurant: 'Pasta La Vista', cuisine: 'Italian', price: 349, rating: 4.8, etaMin: 25, veg: true, spice: 'Mild', desc: 'Silky roasted-garlic parmesan cream sauce tossed with penne, cracked black pepper, and fresh herbs.', img: 'assets/dishes/penne-alfredo.jpg' },
        { id: 'italian-baked-lasagna', name: 'Classic Baked Lasagna', restaurant: 'Trattoria Roma', cuisine: 'Italian', price: 399, rating: 4.9, etaMin: 29, veg: false, spice: 'Mild', desc: 'Layered fresh pasta sheets, slow-simmered ragu, creamy bechamel, aged mozzarella, and basil.', img: 'assets/dishes/baked-lasagna.jpg' },

        // ===== MEXICAN (3) =====
        { id: 'mexican-fiesta-tacos', name: 'Spiced Chickpea & Avocado Tacos', restaurant: 'Verde Cantina', cuisine: 'Mexican', price: 259, rating: 4.8, etaMin: 20, veg: true, spice: 'Medium', desc: 'Warm tortillas loaded with charred spiced chickpeas, fresh avocado, jalapeno, cilantro, and lime.', img: 'assets/dishes/fiesta-tacos.jpg' },
        { id: 'mexican-burrito-bowl', name: 'Smoky Chicken Burrito Bowl', restaurant: 'Mesa Grill', cuisine: 'Mexican', price: 329, rating: 4.8, etaMin: 22, veg: false, spice: 'Medium', desc: 'Cilantro-lime yellow rice topped with black beans, grilled chicken, fresh guacamole, and pico de gallo.', img: 'assets/dishes/burrito-bowl.jpg' },
        { id: 'mexican-loaded-nachos', name: 'Loaded Cheese Nachos', restaurant: 'Salsa Republic', cuisine: 'Mexican', price: 249, rating: 4.7, etaMin: 18, veg: true, spice: 'Medium', desc: 'Crisp corn tortilla chips blanketed in melted cheddar-queso, chunky guacamole, and roasted tomato salsa.', img: 'assets/dishes/loaded-nachos.jpg' },

        // ===== PIZZA (3) =====
        { id: 'pizza-margherita', name: 'Burrata Margherita Pizza', restaurant: 'Toscana Oven', cuisine: 'Pizza', price: 429, rating: 4.8, etaMin: 24, veg: true, spice: 'Mild', desc: '48-hour fermented sourdough topped with San Marzano tomatoes, fresh basil, and creamy burrata.', img: 'assets/dishes/burrata-pizza.jpg' },
        { id: 'pizza-pepperoni', name: 'Pepperoni & Hot Honey Pizza', restaurant: 'Crust Lab', cuisine: 'Pizza', price: 499, rating: 4.7, etaMin: 26, veg: false, spice: 'Medium', desc: 'Crispy cupped pepperoni, aged mozzarella, and chili-infused wildflower honey on wood-fired crust.', img: 'assets/dishes/pepperoni-pizza.jpg' },
        { id: 'pizza-arugula-burrata', name: 'Arugula & Burrata Bianca Pizza', restaurant: 'Forno 91', cuisine: 'Pizza', price: 469, rating: 4.9, etaMin: 25, veg: true, spice: 'Mild', desc: 'Blistered artisan crust finished with torn fresh burrata, baby arugula, pesto drizzle, and sea salt.', img: 'assets/dishes/arugula-burrata-pizza.jpg' },

        // ===== BURGER (3) =====
        { id: 'burger-double-smash', name: 'Double Truffle Smash Burger', restaurant: 'Griddle & Co.', cuisine: 'Burger', price: 319, rating: 4.7, etaMin: 22, veg: false, spice: 'Mild', desc: 'Two lace-edged patties, melted sharp cheddar, pickled jalapenos, and truffle aioli on brioche.', img: 'assets/dishes/smash-burger.jpg' },
        { id: 'burger-crispy-veg', name: 'Mushroom & Swiss Veg Burger', restaurant: 'Bun Theory', cuisine: 'Burger', price: 269, rating: 4.6, etaMin: 20, veg: true, spice: 'Mild', desc: 'Panko-crusted portobello patty, caramelized onions, baby arugula, and roasted garlic sauce.', img: 'assets/dishes/mushroom-veg-burger.jpg' },
        { id: 'burger-smokehouse-fries', name: 'Classic Smokehouse Burger & Fries', restaurant: 'Iron Grill Burgers', cuisine: 'Burger', price: 349, rating: 4.9, etaMin: 23, veg: false, spice: 'Medium', desc: 'Chargrilled double cheeseburger stacked with crispy pickles and house sauce beside skin-on fries.', img: 'assets/dishes/smokehouse-burger.jpg' },

        // ===== SUSHI (3) =====
        { id: 'sushi-salmon-platter', name: 'Salmon & Avocado Nigiri Box', restaurant: 'Sushi Express', cuisine: 'Sushi', price: 649, rating: 4.9, etaMin: 34, veg: false, spice: 'Mild', desc: 'Ten chilled pieces of Atlantic salmon nigiri and uramaki with pickled ginger and real wasabi.', img: 'assets/dishes/salmon-nigiri.jpg' },
        { id: 'sushi-veg-maki', name: 'Avocado & Asparagus Maki', restaurant: 'Koi Kitchen', cuisine: 'Sushi', price: 459, rating: 4.6, etaMin: 29, veg: true, spice: 'Mild', desc: 'Eight hand-rolled tempura asparagus and avocado rolls topped with toasted sesame.', img: 'assets/dishes/avocado-maki.jpg' },
        { id: 'sushi-dragon-board', name: "Chef's Dragon & Nigiri Board", restaurant: 'Nori Atelier', cuisine: 'Sushi', price: 699, rating: 4.9, etaMin: 32, veg: false, spice: 'Mild', desc: 'Signature slate spread of avocado dragon rolls, salmon nigiri, hosomaki, edamame, and fresh wasabi.', img: 'assets/dishes/dragon-sushi-board.jpg' },

        // ===== DESSERT (3) =====
        { id: 'dessert-gulab-jamun-rabri', name: 'Gulab Jamun with Rabri', restaurant: 'Royal Mithai Co.', cuisine: 'Dessert', price: 169, rating: 4.9, etaMin: 15, veg: true, spice: 'Mild', desc: 'Four warm saffron-soaked khoya dumplings nestled in pistachio rabri and dried rose petals.', img: 'assets/dishes/gulab-jamun-rabri.jpg' },
        { id: 'dessert-donut-glaze', name: 'Belgian Chocolate Donuts', restaurant: 'Sugar Foundry', cuisine: 'Dessert', price: 249, rating: 4.7, etaMin: 18, veg: true, spice: 'Mild', desc: 'Box of four warm brioche rings dipped in dark ganache, salted caramel, and hazelnut crunch.', img: 'assets/dishes/chocolate-donuts.jpg' },
        { id: 'dessert-cupcake-berry', name: 'Berry Mascarpone Cupcakes', restaurant: 'Mille Bakery', cuisine: 'Dessert', price: 229, rating: 4.8, etaMin: 21, veg: true, spice: 'Mild', desc: 'Fluffy Madagascar vanilla sponge crowned with whipped mascarpone and tart raspberry swirl.', img: 'assets/dishes/berry-cupcakes.jpg' },

        // ===== CHAI & COFFEE (3) =====
        { id: 'drink-kulhad-chai', name: 'Kulhad Masala Chai', restaurant: 'Tapri House', cuisine: 'Chai & Coffee', price: 89, rating: 4.9, etaMin: 12, veg: true, spice: 'Mild', desc: 'Slow-brewed Assam tea infused with crushed cardamom, ginger, and cinnamon served in clay kulhads.', img: 'assets/dishes/kulhad-masala-chai.jpg' },
        { id: 'coffee-velvet-latte', name: 'Single-Origin Flat White', restaurant: 'Roast & Bloom', cuisine: 'Chai & Coffee', price: 189, rating: 4.8, etaMin: 16, veg: true, spice: 'Mild', desc: 'Chikmagalur estate espresso poured into silky micro-foamed milk with cocoa notes.', img: 'assets/dishes/flat-white.jpg' },
        { id: 'coffee-cold-brew', name: 'Iced Caramel Cold Brew', restaurant: 'Bean Atelier', cuisine: 'Chai & Coffee', price: 219, rating: 4.7, etaMin: 15, veg: true, spice: 'Mild', desc: '18-hour slow-steeped Arabica over crystal ice finished with house-salted caramel cream.', img: 'assets/dishes/caramel-cold-brew.jpg' },
    ];

    const INFO_CONTENT = {
        who: { title: 'Who We Are', body: 'FoodDrop is a food discovery and delivery showcase designed around fast browsing, clear pricing, and zero clutter. All 51 dishes, images, accounts, favorites, and orders run 100% locally in your browser.' },
        blog: { title: 'FoodDrop Journal', body: 'Stories on neighborhood bakeries, small-batch Indian coffee roasters, and kitchen craftsmanship are curated weekly across Delhi NCR, Mumbai, and Bengaluru.' },
        partner: { title: 'Partner With Us', body: 'Independent restaurants and cloud kitchens can join FoodDrop with transparent commission tiers and priority dispatch support. In this portfolio preview, onboarding inquiries are disabled.' },
        careers: { title: 'Careers at FoodDrop', body: 'We love collaborating with frontend engineers, product designers, and logistics builders obsessed with craft and speed. Follow ADESH-011 on GitHub to explore more shipped projects.' },
        privacy: { title: 'Privacy Policy', body: 'This portfolio demo does not transmit personal data to any server. Your selected city, cart items, Gold status, favorites, order history, and account stay strictly inside your browser storage.' },
        terms: { title: 'Terms of Use', body: 'FoodDrop is an educational UI/UX project. Menu prices, delivery ETAs, promo codes (GOLD30), payment methods, and live tracker statuses are simulated with no real payment processing.' },
        security: { title: 'Security', body: 'Search rendering uses safe DOM APIs without raw HTML interpolation, passwords use salted SHA-256 hashing locally, phone numbers are validated against Indian mobile patterns, and zero trackers are embedded.' },
        'add-restaurant': { title: 'Add Your Restaurant', body: 'Want your kitchen featured in the next FoodDrop drop? Prepare menu photography, veg/non-veg classification, and average prep times. Listing submissions will launch in a future full-stack release.' },
        help: { title: 'Help & Support', body: 'Click any dish card to choose portion size and add-ons, tap the heart icon to save favorites, toggle FoodDrop Gold (or spend ₹599+) for free delivery, and apply promo GOLD30 in the cart.' },
        'store-play': { title: 'Google Play Preview', body: 'The FoodDrop Android app is in concept preview right now. Meanwhile, this responsive web app offers the complete 51-dish menu, offline photos, cart, and order tracker.' },
        'store-ios': { title: 'App Store Preview', body: 'The FoodDrop iOS app is in concept preview right now. Add this site to your Home Screen or browse seamlessly right inside Safari.' },
    };

    const TRACKER_STATUSES = [
        { headline: 'Order confirmed', sub: 'Kitchen received your ticket' },
        { headline: 'Preparing your feast', sub: 'Chefs are cooking your dishes fresh' },
        { headline: 'Out for delivery', sub: 'Your rider is headed your way' },
        { headline: 'Order delivered', sub: 'Enjoy your meal!' },
    ];

    const ITEM_MAP = new Map(MENU_ITEMS.map((item) => [item.id, item]));

    // ===== STORAGE HELPERS =====
    function readStorage(key, fallback) {
        try {
            const raw = window.localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch {
            return fallback;
        }
    }

    function writeStorage(key, value) {
        try {
            window.localStorage.setItem(key, JSON.stringify(value));
        } catch {
            // Ignore private mode / quota errors
        }
    }

    function readActiveUser() {
        const fromLocal = readStorage(STORAGE_KEYS.user, null);
        if (fromLocal && fromLocal.name) return fromLocal;
        try {
            const raw = window.sessionStorage.getItem(STORAGE_KEYS.user);
            const fromSession = raw ? JSON.parse(raw) : null;
            return fromSession && fromSession.name ? fromSession : null;
        } catch {
            return null;
        }
    }

    function formatINR(amount) {
        return `\u20B9${Math.round(amount).toLocaleString('en-IN')}`;
    }

    // Migrate old { [itemId]: number } cart entries to rich line items
    function normalizeCart(raw) {
        const out = {};
        if (!raw || typeof raw !== 'object') return out;
        Object.entries(raw).forEach(([key, val]) => {
            if (typeof val === 'number' && val > 0 && ITEM_MAP.has(key)) {
                const item = ITEM_MAP.get(key);
                out[key] = { itemId: key, qty: val, addonIds: [], addonLabels: [], unitPrice: item.price };
            } else if (val && typeof val === 'object' && ITEM_MAP.has(val.itemId) && val.qty > 0) {
                const item = ITEM_MAP.get(val.itemId);
                const addonIds = Array.isArray(val.addonIds) ? [...val.addonIds].sort() : [];
                const unitPrice = typeof val.unitPrice === 'number' && val.unitPrice > 0 ? val.unitPrice : item.price;
                out[key] = {
                    itemId: val.itemId,
                    qty: Number(val.qty),
                    addonIds,
                    addonLabels: Array.isArray(val.addonLabels) ? val.addonLabels : [],
                    unitPrice,
                };
            }
        });
        return out;
    }

    // ===== STATE =====
    const savedCity = readStorage(STORAGE_KEYS.city, 'Delhi NCR');
    const state = {
        city: Object.prototype.hasOwnProperty.call(CITY_ETA_OFFSET, savedCity) ? savedCity : 'Delhi NCR',
        cuisine: 'All',
        query: '',
        vegOnly: false,
        sort: 'recommended',
        goldActive: Boolean(readStorage(STORAGE_KEYS.gold, false)),
        promoApplied: Boolean(readStorage(STORAGE_KEYS.promo, false)),
        cart: normalizeCart(readStorage(STORAGE_KEYS.cart, {})),
        user: readActiveUser(),
        favoritesMap: readStorage(STORAGE_KEYS.favorites, {}),
        paymentMethod: 'UPI',
        showingReceipt: false,
        trackerStep: 0,
        trackerTimer: null,
        modalItemId: null,
        modalSizeId: null,
        modalAddonIds: new Set(),
        modalQty: 1,
    };

    function userFavKey() {
        return state.user && state.user.email ? state.user.email.toLowerCase() : 'guest';
    }

    function getFavorites() {
        const list = state.favoritesMap[userFavKey()];
        return new Set(Array.isArray(list) ? list : []);
    }

    function toggleFavorite(itemId) {
        const key = userFavKey();
        const set = getFavorites();
        const added = !set.has(itemId);
        if (added) set.add(itemId);
        else set.delete(itemId);
        state.favoritesMap[key] = Array.from(set);
        writeStorage(STORAGE_KEYS.favorites, state.favoritesMap);
        renderDishes();
        if (state.modalItemId === itemId) syncModalFav();
        const item = ITEM_MAP.get(itemId);
        if (item) showToast(added ? `Saved ${item.name} to Favorites.` : `Removed ${item.name} from Favorites.`);
    }

    // ===== DOM REFERENCES =====
    const preloader = document.getElementById('preloader');
    const heroBgImg = document.getElementById('hero-bg-img');
    const header = document.getElementById('header');
    const backToTop = document.getElementById('back-to-top');
    const scrollIndicator = document.getElementById('scroll-indicator');
    const menuToggle = document.getElementById('menu-toggle');
    const nav = document.getElementById('nav');
    const cityPicker = document.getElementById('city-picker');
    const cityBtn = document.getElementById('city-btn');
    const cityLabel = document.getElementById('city-label');
    const cartCityLabel = document.getElementById('cart-city-label');
    const searchInput = document.getElementById('search-input');
    const searchClear = document.getElementById('search-clear');
    const suggestionsBox = document.getElementById('search-suggestions');
    const goldCta = document.getElementById('gold-cta');
    const goldCtaLabel = document.getElementById('gold-cta-label');
    const goldStatusPill = document.getElementById('gold-status-pill');
    const cartGoldToggle = document.getElementById('cart-gold-toggle');
    const dishGrid = document.getElementById('dish-grid');
    const resultsCount = document.getElementById('results-count');
    const favoritesPill = document.getElementById('favorites-pill');
    const vegToggle = document.getElementById('veg-toggle');
    const sortSelect = document.getElementById('sort-select');
    const clearFiltersBtn = document.getElementById('clear-filters-btn');

    const cartToggleBtn = document.getElementById('cart-toggle-btn');
    const cartBadge = document.getElementById('cart-badge');
    const cartScrim = document.getElementById('cart-scrim');
    const cartDrawer = document.getElementById('cart-drawer');
    const cartCloseBtn = document.getElementById('cart-close-btn');
    const cartEmptyState = document.getElementById('cart-empty-state');
    const cartFilledState = document.getElementById('cart-filled-state');
    const cartItemsList = document.getElementById('cart-items-list');
    const cartFooter = document.getElementById('cart-footer');
    const cartReceipt = document.getElementById('cart-receipt');
    const deliveryNudge = document.getElementById('delivery-nudge');
    const deliveryNudgeText = document.getElementById('delivery-nudge-text');
    const nudgeTrack = document.getElementById('nudge-track');
    const nudgeFill = document.getElementById('nudge-fill');
    const receiptIdEl = document.getElementById('receipt-id');
    const receiptSummaryEl = document.getElementById('receipt-summary');
    const trackerHeadline = document.getElementById('tracker-headline');
    const promoInput = document.getElementById('promo-input');
    const promoApplyBtn = document.getElementById('promo-apply-btn');
    const promoFeedback = document.getElementById('promo-feedback');
    const billSubtotal = document.getElementById('bill-subtotal');
    const billDelivery = document.getElementById('bill-delivery');
    const billDiscountRow = document.getElementById('bill-discount-row');
    const billDiscount = document.getElementById('bill-discount');
    const billTax = document.getElementById('bill-tax');
    const billTotal = document.getElementById('bill-total');
    const placeOrderTotal = document.getElementById('place-order-total');

    const mobileCartBar = document.getElementById('mobile-cart-bar');
    const mobileCartCount = document.getElementById('mobile-cart-count');
    const mobileCartTotal = document.getElementById('mobile-cart-total');

    const dishModal = document.getElementById('dish-modal');
    const dishModalImg = document.getElementById('dish-modal-img');
    const dishModalCuisine = document.getElementById('dish-modal-cuisine');
    const dishModalSpice = document.getElementById('dish-modal-spice');
    const dishModalDiet = document.getElementById('dish-modal-diet');
    const dishModalTitle = document.getElementById('dish-modal-title');
    const dishModalMeta = document.getElementById('dish-modal-meta');
    const dishModalDesc = document.getElementById('dish-modal-desc');
    const dishModalFav = document.getElementById('dish-modal-fav');
    const dishSizeSection = document.getElementById('dish-size-section');
    const dishSizeList = document.getElementById('dish-size-list');
    const dishAddonList = document.getElementById('dish-addon-list');
    const dishModalQtyEl = document.getElementById('dish-modal-qty');
    const dishModalTotalEl = document.getElementById('dish-modal-total');

    const authNavLogin = document.getElementById('auth-nav-login');
    const authNavSignup = document.getElementById('auth-nav-signup');
    const authNavUser = document.getElementById('auth-nav-user');
    const userMenuWrap = authNavUser;
    const userMenuBtn = document.getElementById('user-menu-btn');
    const userDropdownName = document.getElementById('user-dropdown-name');
    const userDropdownEmail = document.getElementById('user-dropdown-email');
    const userDropdownRemember = document.getElementById('user-dropdown-remember');
    const userAvatar = document.getElementById('user-avatar');
    const userNameLabel = document.getElementById('user-name-label');
    const heroEyebrow = document.getElementById('hero-eyebrow');

    const infoModal = document.getElementById('info-modal');
    const infoTitle = document.getElementById('info-title');
    const infoBody = document.getElementById('info-body');
    const toastEl = document.getElementById('toast');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ===== PRELOADER =====
    let preloaderDone = false;
    function dismissPreloader() {
        if (preloaderDone) return;
        preloaderDone = true;
        if (preloader) preloader.classList.add('hidden');
        if (heroBgImg) heroBgImg.classList.add('loaded');
    }
    window.addEventListener('load', dismissPreloader);
    setTimeout(dismissPreloader, 450);

    // ===== TOAST =====
    let toastTimer;
    function showToast(message) {
        clearTimeout(toastTimer);
        toastEl.textContent = message;
        toastEl.classList.add('show');
        toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3000);
    }

    // ===== HEADER & SCROLL =====
    window.addEventListener('scroll', () => {
        const y = window.scrollY;
        header.classList.toggle('scrolled', y > 40);
        backToTop.classList.toggle('visible', y > 520);
        if (scrollIndicator) scrollIndicator.style.opacity = String(Math.max(0, 1 - y / 340));
    }, { passive: true });

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (e) => {
            const href = anchor.getAttribute('href');
            if (!href || href === '#') return;
            const target = document.querySelector(href);
            if (!target) return;
            e.preventDefault();
            closeMobileNav();
            target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
        });
    });

    function anyOverlayOpen() {
        return cartDrawer.classList.contains('open')
            || !dishModal.hidden
            || !infoModal.hidden
            || nav.classList.contains('open');
    }

    function syncBodyScroll() {
        document.body.style.overflow = anyOverlayOpen() ? 'hidden' : '';
    }

    // ===== MOBILE MENU =====
    function closeMobileNav() {
        menuToggle.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
        nav.classList.remove('open');
        syncBodyScroll();
    }

    menuToggle.addEventListener('click', () => {
        const opening = !nav.classList.contains('open');
        menuToggle.classList.toggle('active', opening);
        menuToggle.setAttribute('aria-expanded', String(opening));
        nav.classList.toggle('open', opening);
        syncBodyScroll();
    });

    // ===== CITY PICKER =====
    function adjustedEta(baseEta) {
        return Math.max(12, baseEta + (CITY_ETA_OFFSET[state.city] || 0));
    }

    function applyCity(city, notify = false) {
        if (!Object.prototype.hasOwnProperty.call(CITY_ETA_OFFSET, city)) return;
        state.city = city;
        writeStorage(STORAGE_KEYS.city, city);
        cityLabel.textContent = city;
        cartCityLabel.textContent = city;

        document.querySelectorAll('.city-option').forEach((opt) => {
            const active = opt.dataset.city === city;
            opt.classList.toggle('active', active);
            opt.setAttribute('aria-selected', String(active));
        });
        document.querySelectorAll('.mobile-city-btn').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.city === city);
        });
        document.querySelectorAll('.cuisine-time[data-base-eta]').forEach((el) => {
            const eta = adjustedEta(Number(el.dataset.baseEta));
            el.textContent = `${eta}\u2013${eta + 8} min`;
        });

        renderDishes();
        if (notify) showToast(`Delivery city set to ${city}.`);
    }

    cityBtn.addEventListener('click', () => {
        const open = cityPicker.classList.toggle('open');
        cityBtn.setAttribute('aria-expanded', String(open));
    });
    document.querySelectorAll('.city-option').forEach((opt) => {
        opt.addEventListener('click', () => {
            applyCity(opt.dataset.city, true);
            cityPicker.classList.remove('open');
            cityBtn.setAttribute('aria-expanded', 'false');
        });
    });
    document.querySelectorAll('.mobile-city-btn').forEach((btn) => {
        btn.addEventListener('click', () => applyCity(btn.dataset.city, true));
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.city-picker')) {
            cityPicker.classList.remove('open');
            cityBtn.setAttribute('aria-expanded', 'false');
        }
        if (!e.target.closest('.search-box')) suggestionsBox.classList.remove('active');
        if (userMenuWrap && !e.target.closest('.user-menu-wrap')) {
            userMenuWrap.classList.remove('open');
            userMenuBtn.setAttribute('aria-expanded', 'false');
        }
    });

    // ===== GOLD MEMBERSHIP =====
    function renderGoldState() {
        goldCta.classList.toggle('active', state.goldActive);
        goldCta.setAttribute('aria-pressed', String(state.goldActive));
        goldCtaLabel.textContent = state.goldActive ? 'FoodDrop Gold Active \u2014 Remove' : 'Activate FoodDrop Gold';
        goldStatusPill.hidden = !state.goldActive;
        cartGoldToggle.classList.toggle('active', state.goldActive);
        cartGoldToggle.setAttribute('aria-checked', String(state.goldActive));
        renderCart();
    }

    function toggleGold() {
        state.goldActive = !state.goldActive;
        writeStorage(STORAGE_KEYS.gold, state.goldActive);
        renderGoldState();
        showToast(state.goldActive ? 'FoodDrop Gold activated \u2014 free delivery unlocked.' : 'FoodDrop Gold removed from this session.');
    }

    goldCta.addEventListener('click', toggleGold);
    cartGoldToggle.addEventListener('click', toggleGold);
    document.querySelectorAll('.benefit-card').forEach((card) => {
        card.addEventListener('click', () => {
            showToast(`${card.dataset.benefit || 'Gold benefit'} is included when FoodDrop Gold is active.`);
        });
    });

    if (!prefersReducedMotion) {
        const sparkleContainer = document.querySelector('.gold-sparkles');
        if (sparkleContainer) {
            for (let i = 0; i < 16; i += 1) {
                const sparkle = document.createElement('div');
                sparkle.className = 'sparkle';
                sparkle.style.left = `${(i * 6.3 + 4) % 96}%`;
                sparkle.style.top = `${(i * 23 + 11) % 88}%`;
                sparkle.style.animationDelay = `${(i * 0.45).toFixed(2)}s`;
                sparkleContainer.appendChild(sparkle);
            }
        }
    }

    // ===== SVG HELPERS =====
    function makeSvg(tag, attrs, children) {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', tag);
        Object.entries(attrs).forEach(([k, v]) => svg.setAttribute(k, String(v)));
        children.forEach(([ctag, cattrs]) => {
            const c = document.createElementNS('http://www.w3.org/2000/svg', ctag);
            Object.entries(cattrs).forEach(([k, v]) => c.setAttribute(k, String(v)));
            svg.appendChild(c);
        });
        return svg;
    }

    const createStarSvg = (size = 11) => makeSvg('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': 'true' }, [
        ['polygon', { points: '12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2' }],
    ]);
    const createClockSvg = (size = 11) => makeSvg('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, [
        ['circle', { cx: 12, cy: 12, r: 10 }],
        ['polyline', { points: '12 6 12 12 16 14' }],
    ]);
    const createHeartSvg = (size = 16) => makeSvg('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, [
        ['path', { d: 'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z' }],
    ]);

    // ===== PERSISTENT DISH CARD CACHE (ZERO <img> REFETCH / FLICKER) =====
    const cardCache = new Map();
    const emptyStateNode = (() => {
        const empty = document.createElement('div');
        empty.className = 'dish-empty';
        const h3 = document.createElement('h3');
        h3.id = 'dish-empty-title';
        h3.textContent = 'No dishes match your filters';
        const p = document.createElement('p');
        p.id = 'dish-empty-desc';
        p.textContent = 'Try clearing your search query or switching off Veg only to explore the full menu.';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'primary-btn';
        btn.textContent = 'Reset filters';
        btn.addEventListener('click', resetFilters);
        empty.append(h3, p, btn);
        return empty;
    })();

    function getBaseQty(itemId) {
        return state.cart[itemId] ? state.cart[itemId].qty : 0;
    }

    function getItemTotalQty(itemId) {
        let sum = 0;
        Object.values(state.cart).forEach((entry) => {
            if (entry.itemId === itemId) sum += entry.qty;
        });
        return sum;
    }

    function createStepperElement(cartKey, qty, stopProp = false) {
        const stepper = document.createElement('div');
        stepper.className = 'qty-stepper';
        const minus = document.createElement('button');
        minus.type = 'button';
        minus.setAttribute('aria-label', 'Decrease quantity');
        minus.textContent = '\u2212';
        minus.addEventListener('click', (e) => {
            if (stopProp) e.stopPropagation();
            updateCartEntry(cartKey, -1);
        });
        const count = document.createElement('span');
        count.textContent = String(qty);
        const plus = document.createElement('button');
        plus.type = 'button';
        plus.setAttribute('aria-label', 'Increase quantity');
        plus.textContent = '+';
        plus.addEventListener('click', (e) => {
            if (stopProp) e.stopPropagation();
            updateCartEntry(cartKey, 1);
        });
        stepper.append(minus, count, plus);
        return stepper;
    }

    function buildDishCard(item) {
        const card = document.createElement('article');
        card.className = 'dish-card';
        card.dataset.itemId = item.id;

        const imgWrap = document.createElement('div');
        imgWrap.className = 'dish-img-wrap';

        const img = document.createElement('img');
        img.src = item.img;
        img.alt = `${item.name} from ${item.restaurant}`;
        img.loading = 'lazy';

        const badges = document.createElement('div');
        badges.className = 'dish-badges';
        const cuisineBadge = document.createElement('span');
        cuisineBadge.className = 'dish-cuisine-badge';
        cuisineBadge.textContent = item.cuisine;
        const ratingBadge = document.createElement('span');
        ratingBadge.className = 'dish-rating-badge';
        ratingBadge.append(createStarSvg(11), document.createTextNode(item.rating.toFixed(1)));
        badges.append(cuisineBadge, ratingBadge);

        const favBtn = document.createElement('button');
        favBtn.type = 'button';
        favBtn.className = 'fav-btn';
        favBtn.setAttribute('aria-label', `Save ${item.name} to favorites`);
        favBtn.setAttribute('aria-pressed', 'false');
        favBtn.appendChild(createHeartSvg(16));
        favBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleFavorite(item.id);
        });

        imgWrap.append(img, badges, favBtn);

        const body = document.createElement('div');
        body.className = 'dish-body';

        const head = document.createElement('div');
        head.className = 'dish-head';
        const titleWrap = document.createElement('div');
        titleWrap.className = 'dish-title-wrap';
        const diet = document.createElement('span');
        diet.className = item.veg ? 'diet-mark veg' : 'diet-mark';
        diet.setAttribute('role', 'img');
        diet.setAttribute('aria-label', item.veg ? 'Vegetarian' : 'Non-vegetarian');
        const title = document.createElement('h3');
        title.className = 'dish-title';
        title.textContent = item.name;
        title.title = item.name;
        titleWrap.append(diet, title);
        head.appendChild(titleWrap);

        const rest = document.createElement('p');
        rest.className = 'dish-restaurant';
        rest.textContent = item.restaurant;

        const desc = document.createElement('p');
        desc.className = 'dish-desc';
        desc.textContent = item.desc;

        const metaRow = document.createElement('div');
        metaRow.className = 'dish-meta-row';
        const priceWrap = document.createElement('div');
        priceWrap.className = 'dish-price-wrap';
        const price = document.createElement('span');
        price.className = 'dish-price';
        price.textContent = formatINR(item.price);
        const eta = document.createElement('span');
        eta.className = 'dish-eta';
        priceWrap.append(price, eta);

        const actionSlot = document.createElement('div');
        actionSlot.className = 'dish-action-slot';
        metaRow.append(priceWrap, actionSlot);

        body.append(head, rest, desc, metaRow);
        card.append(imgWrap, body);

        card.addEventListener('click', () => openDishModal(item.id));
        return { card, eta, favBtn, actionSlot, lastQty: -1, lastEta: -1, lastFav: null };
    }

    MENU_ITEMS.forEach((item) => {
        const entry = buildDishCard(item);
        cardCache.set(item.id, entry);
        dishGrid.appendChild(entry.card);
    });

    // ===== FILTERING & SMOOTH PATCH RENDER =====
    function getFilteredDishes() {
        const q = state.query.trim().toLowerCase();
        const favs = getFavorites();
        const filtered = MENU_ITEMS.filter((item) => {
            if (state.cuisine === 'Favorites' && !favs.has(item.id)) return false;
            else if (state.cuisine !== 'All' && state.cuisine !== 'Favorites' && item.cuisine !== state.cuisine) return false;
            if (state.vegOnly && !item.veg) return false;
            if (q) {
                const hay = `${item.name} ${item.restaurant} ${item.cuisine} ${item.desc}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });

        const sorted = [...filtered];
        switch (state.sort) {
            case 'rating':
                sorted.sort((a, b) => b.rating - a.rating || a.price - b.price);
                break;
            case 'eta':
                sorted.sort((a, b) => a.etaMin - b.etaMin);
                break;
            case 'price-asc':
                sorted.sort((a, b) => a.price - b.price);
                break;
            case 'price-desc':
                sorted.sort((a, b) => b.price - a.price);
                break;
            default:
                break;
        }
        return sorted;
    }

    function syncFilterUI() {
        const favCount = getFavorites().size;
        if (favoritesPill) {
            favoritesPill.textContent = favCount > 0 ? `Favorites (${favCount})` : 'Favorites';
        }
        document.querySelectorAll('.hero-tags .tag').forEach((tag) => {
            tag.classList.toggle('active', tag.dataset.cuisine === state.cuisine);
        });
        document.querySelectorAll('#filter-pills .filter-pill').forEach((pill) => {
            const active = pill.dataset.cuisine === state.cuisine;
            pill.classList.toggle('active', active);
            pill.setAttribute('aria-selected', String(active));
        });
        document.querySelectorAll('#cuisine-carousel .cuisine-card').forEach((card) => {
            card.classList.toggle('active', card.dataset.cuisine === state.cuisine);
        });
        vegToggle.classList.toggle('active', state.vegOnly);
        vegToggle.setAttribute('aria-pressed', String(state.vegOnly));
        sortSelect.value = state.sort;
        searchClear.hidden = !state.query;

        const hasActiveFilter = state.cuisine !== 'All' || state.vegOnly || state.query.trim() !== '' || state.sort !== 'recommended';
        clearFiltersBtn.hidden = !hasActiveFilter;
    }

    function renderDishes() {
        syncFilterUI();
        const favs = getFavorites();
        const dishes = getFilteredDishes();
        const visibleIds = new Set(dishes.map((d) => d.id));

        const noun = dishes.length === 1 ? 'dish' : 'dishes';
        const suffix = state.query.trim() ? ` matching "${state.query.trim()}"` : '';
        resultsCount.textContent = `Showing ${dishes.length} ${noun} in ${state.city}${suffix}`;

        // Hide non-matching cached nodes without destroying <img>
        cardCache.forEach((entry, id) => {
            entry.card.classList.toggle('is-hidden', !visibleIds.has(id));
        });

        // Reorder visible nodes smoothly (appendChild moves existing DOM node without refetching images)
        dishes.forEach((item) => {
            const entry = cardCache.get(item.id);
            const etaVal = adjustedEta(item.etaMin);
            if (entry.lastEta !== etaVal) {
                entry.eta.textContent = '';
                entry.eta.append(createClockSvg(11), document.createTextNode(`${etaVal} min`));
                entry.lastEta = etaVal;
            }
            const isFav = favs.has(item.id);
            if (entry.lastFav !== isFav) {
                entry.favBtn.classList.toggle('active', isFav);
                entry.favBtn.setAttribute('aria-pressed', String(isFav));
                entry.lastFav = isFav;
            }
            const totalQty = getItemTotalQty(item.id);
            const baseQty = getBaseQty(item.id);
            if (entry.lastQty !== totalQty) {
                entry.actionSlot.textContent = '';
                if (baseQty > 0 && baseQty === totalQty) {
                    entry.actionSlot.appendChild(createStepperElement(item.id, baseQty, true));
                } else if (totalQty > 0) {
                    const addMore = document.createElement('button');
                    addMore.type = 'button';
                    addMore.className = 'add-btn';
                    addMore.textContent = `+ Add (${totalQty})`;
                    addMore.addEventListener('click', (e) => {
                        e.stopPropagation();
                        openDishModal(item.id);
                    });
                    entry.actionSlot.appendChild(addMore);
                } else {
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'add-btn';
                    btn.textContent = '+ Add';
                    btn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        addConfiguredToCart(item.id, [], [], item.price, 1, true);
                    });
                    entry.actionSlot.appendChild(btn);
                }
                entry.lastQty = totalQty;
            }
            dishGrid.appendChild(entry.card);
        });

        if (dishes.length === 0) {
            const titleEl = emptyStateNode.querySelector('#dish-empty-title');
            const descEl = emptyStateNode.querySelector('#dish-empty-desc');
            if (state.cuisine === 'Favorites') {
                titleEl.textContent = 'No favorites saved yet';
                descEl.textContent = 'Tap the heart icon on any dish to keep it handy for next time.';
            } else {
                titleEl.textContent = 'No dishes match your filters';
                descEl.textContent = 'Try clearing your search query or switching off Veg only to explore the full menu.';
            }
            dishGrid.appendChild(emptyStateNode);
        } else if (emptyStateNode.parentNode === dishGrid) {
            emptyStateNode.remove();
        }
    }

    function resetFilters() {
        state.cuisine = 'All';
        state.query = '';
        state.vegOnly = false;
        state.sort = 'recommended';
        searchInput.value = '';
        suggestionsBox.classList.remove('active');
        renderDishes();
    }

    function scrollToMenu() {
        const el = document.getElementById('menu-toolbar');
        if (el) el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    }

    document.querySelectorAll('.hero-tags .tag').forEach((tag) => {
        tag.addEventListener('click', () => {
            state.cuisine = tag.dataset.cuisine || 'All';
            state.query = '';
            searchInput.value = '';
            renderDishes();
            scrollToMenu();
        });
    });
    document.querySelectorAll('#filter-pills .filter-pill').forEach((pill) => {
        pill.addEventListener('click', () => {
            state.cuisine = pill.dataset.cuisine || 'All';
            renderDishes();
        });
    });
    document.querySelectorAll('#cuisine-carousel .cuisine-card').forEach((card) => {
        const selectCard = () => {
            const next = card.dataset.cuisine || 'All';
            state.cuisine = state.cuisine === next ? 'All' : next;
            renderDishes();
            scrollToMenu();
        };
        card.addEventListener('click', selectCard);
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                selectCard();
            }
        });
    });

    vegToggle.addEventListener('click', () => {
        state.vegOnly = !state.vegOnly;
        renderDishes();
    });
    sortSelect.addEventListener('change', () => {
        state.sort = sortSelect.value;
        renderDishes();
    });
    clearFiltersBtn.addEventListener('click', resetFilters);

    // ===== SEARCH & SAFE SUGGESTIONS =====
    function renderSuggestions(rawQuery) {
        const q = rawQuery.trim().toLowerCase();
        suggestionsBox.textContent = '';
        if (!q) {
            suggestionsBox.classList.remove('active');
            return;
        }
        const matches = MENU_ITEMS.filter((item) => (
            item.name.toLowerCase().includes(q)
            || item.restaurant.toLowerCase().includes(q)
            || item.cuisine.toLowerCase().includes(q)
        )).slice(0, 6);

        if (matches.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'suggestion-item';
            empty.textContent = `No matches for "${rawQuery.trim()}"`;
            suggestionsBox.appendChild(empty);
            suggestionsBox.classList.add('active');
            return;
        }

        matches.forEach((item) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'suggestion-item';
            btn.setAttribute('role', 'option');
            const meta = document.createElement('span');
            meta.className = 'suggestion-meta';
            const name = document.createElement('span');
            name.textContent = item.name;
            const sub = document.createElement('span');
            sub.className = 'suggestion-sub';
            sub.textContent = `${item.restaurant} \u00B7 ${formatINR(item.price)}`;
            meta.append(name, sub);
            const type = document.createElement('span');
            type.className = 'suggestion-type';
            type.textContent = item.cuisine;
            btn.append(meta, type);
            btn.addEventListener('click', () => {
                searchInput.value = item.name;
                state.query = item.name;
                state.cuisine = 'All';
                suggestionsBox.classList.remove('active');
                renderDishes();
                scrollToMenu();
            });
            suggestionsBox.appendChild(btn);
        });
        suggestionsBox.classList.add('active');
    }

    searchInput.addEventListener('input', (e) => {
        state.query = e.target.value;
        searchClear.hidden = !state.query;
        renderSuggestions(state.query);
        renderDishes();
    });
    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            suggestionsBox.classList.remove('active');
            scrollToMenu();
        }
    });
    const searchSubmitBtn = document.getElementById('search-submit-btn');
    if (searchSubmitBtn) {
        searchSubmitBtn.addEventListener('click', () => {
            suggestionsBox.classList.remove('active');
            scrollToMenu();
        });
    }
    searchClear.addEventListener('click', () => {
        searchInput.value = '';
        state.query = '';
        searchClear.hidden = true;
        suggestionsBox.classList.remove('active');
        searchInput.focus();
        renderDishes();
    });

    // ===== DISH QUICK-VIEW & ADD-ONS MODAL =====
    function getExtrasForCuisine(cuisine) {
        return CUISINE_EXTRAS[cuisine] || { sizes: null, addons: [] };
    }

    function computeModalUnitPrice() {
        const item = ITEM_MAP.get(state.modalItemId);
        if (!item) return 0;
        const extras = getExtrasForCuisine(item.cuisine);
        let unit = item.price;
        if (extras.sizes && state.modalSizeId) {
            const found = extras.sizes.find((s) => s.id === state.modalSizeId);
            if (found) unit += found.price;
        }
        (extras.addons || []).forEach((a) => {
            if (state.modalAddonIds.has(a.id)) unit += a.price;
        });
        return unit;
    }

    function syncModalPrice() {
        dishModalQtyEl.textContent = String(state.modalQty);
        dishModalTotalEl.textContent = formatINR(computeModalUnitPrice() * state.modalQty);
    }

    function syncModalFav() {
        const isFav = getFavorites().has(state.modalItemId);
        dishModalFav.classList.toggle('active', isFav);
        dishModalFav.setAttribute('aria-pressed', String(isFav));
    }

    function openDishModal(itemId) {
        const item = ITEM_MAP.get(itemId);
        if (!item) return;
        const extras = getExtrasForCuisine(item.cuisine);
        state.modalItemId = itemId;
        state.modalSizeId = extras.sizes ? extras.sizes[0].id : null;
        state.modalAddonIds = new Set();
        state.modalQty = 1;

        dishModalImg.src = item.img;
        dishModalImg.alt = item.name;
        dishModalCuisine.textContent = item.cuisine;
        dishModalSpice.textContent = item.spice || 'Medium';
        dishModalSpice.className = `spice-badge ${(item.spice || 'medium').toLowerCase()}`;
        dishModalDiet.className = item.veg ? 'diet-mark veg' : 'diet-mark';
        dishModalTitle.textContent = item.name;
        dishModalMeta.textContent = `${item.restaurant} \u00B7 ${adjustedEta(item.etaMin)} min \u00B7 \u2605 ${item.rating.toFixed(1)}`;
        dishModalDesc.textContent = item.desc;
        syncModalFav();

        dishSizeList.textContent = '';
        if (extras.sizes) {
            dishSizeSection.hidden = false;
            extras.sizes.forEach((sz, idx) => {
                const label = document.createElement('label');
                label.className = 'addon-option';
                const left = document.createElement('span');
                left.className = 'addon-option-left';
                const input = document.createElement('input');
                input.type = 'radio';
                input.name = 'dish-size';
                input.value = sz.id;
                input.checked = idx === 0;
                input.addEventListener('change', () => {
                    state.modalSizeId = sz.id;
                    syncModalPrice();
                });
                left.append(input, document.createTextNode(sz.label));
                const price = document.createElement('span');
                price.className = 'addon-price';
                price.textContent = sz.price > 0 ? `+${formatINR(sz.price)}` : 'Included';
                label.append(left, price);
                dishSizeList.appendChild(label);
            });
        } else {
            dishSizeSection.hidden = true;
        }

        dishAddonList.textContent = '';
        (extras.addons || []).forEach((ad) => {
            const label = document.createElement('label');
            label.className = 'addon-option';
            const left = document.createElement('span');
            left.className = 'addon-option-left';
            const input = document.createElement('input');
            input.type = 'checkbox';
            input.value = ad.id;
            input.addEventListener('change', () => {
                if (input.checked) state.modalAddonIds.add(ad.id);
                else state.modalAddonIds.delete(ad.id);
                syncModalPrice();
            });
            left.append(input, document.createTextNode(ad.label));
            const price = document.createElement('span');
            price.className = 'addon-price';
            price.textContent = `+${formatINR(ad.price)}`;
            label.append(left, price);
            dishAddonList.appendChild(label);
        });

        syncModalPrice();
        dishModal.hidden = false;
        syncBodyScroll();
        document.getElementById('dish-modal-close').focus();
    }

    function closeDishModal() {
        dishModal.hidden = true;
        state.modalItemId = null;
        syncBodyScroll();
    }

    document.getElementById('dish-modal-close').addEventListener('click', closeDishModal);
    dishModal.addEventListener('click', (e) => {
        if (e.target === dishModal) closeDishModal();
    });
    dishModalFav.addEventListener('click', () => {
        if (state.modalItemId) toggleFavorite(state.modalItemId);
    });
    document.getElementById('dish-modal-minus').addEventListener('click', () => {
        state.modalQty = Math.max(1, state.modalQty - 1);
        syncModalPrice();
    });
    document.getElementById('dish-modal-plus').addEventListener('click', () => {
        state.modalQty = Math.min(20, state.modalQty + 1);
        syncModalPrice();
    });
    document.getElementById('dish-modal-add').addEventListener('click', () => {
        const item = ITEM_MAP.get(state.modalItemId);
        if (!item) return;
        const extras = getExtrasForCuisine(item.cuisine);
        const ids = [];
        const labels = [];
        if (extras.sizes && state.modalSizeId && state.modalSizeId !== extras.sizes[0].id) {
            const sz = extras.sizes.find((s) => s.id === state.modalSizeId);
            if (sz) { ids.push(sz.id); labels.push(sz.label.split(' (')[0]); }
        }
        (extras.addons || []).forEach((ad) => {
            if (state.modalAddonIds.has(ad.id)) {
                ids.push(ad.id);
                labels.push(ad.label);
            }
        });
        addConfiguredToCart(item.id, ids, labels, computeModalUnitPrice(), state.modalQty, true);
        closeDishModal();
    });

    // ===== CART & TRACKER =====
    function saveCart() {
        writeStorage(STORAGE_KEYS.cart, state.cart);
    }

    function addConfiguredToCart(itemId, addonIds, addonLabels, unitPrice, qty = 1, notify = false) {
        const sortedIds = [...addonIds].sort();
        const key = sortedIds.length ? `${itemId}::${sortedIds.join('|')}` : itemId;
        if (state.cart[key]) {
            state.cart[key].qty += qty;
        } else {
            state.cart[key] = { itemId, qty, addonIds: sortedIds, addonLabels, unitPrice };
        }
        state.showingReceipt = false;
        stopTracker();
        saveCart();
        renderDishes();
        renderCart();
        if (notify) {
            const item = ITEM_MAP.get(itemId);
            if (item) {
                const suffix = addonLabels.length ? ` (${addonLabels.join(', ')})` : '';
                showToast(`Added ${qty > 1 ? `${qty}\u00D7 ` : ''}${item.name}${suffix} to cart.`);
            }
        }
    }

    function updateCartEntry(cartKey, delta) {
        const entry = state.cart[cartKey];
        if (!entry) return;
        const next = entry.qty + delta;
        if (next <= 0) delete state.cart[cartKey];
        else entry.qty = next;
        state.showingReceipt = false;
        saveCart();
        renderDishes();
        renderCart();
    }

    function removeCartEntry(cartKey) {
        delete state.cart[cartKey];
        saveCart();
        renderDishes();
        renderCart();
    }

    function getCartTotals() {
        let count = 0;
        let subtotal = 0;
        Object.values(state.cart).forEach((entry) => {
            if (!ITEM_MAP.has(entry.itemId) || entry.qty <= 0) return;
            count += entry.qty;
            subtotal += entry.unitPrice * entry.qty;
        });
        const freeByGold = state.goldActive;
        const freeByThreshold = subtotal >= FREE_DELIVERY_THRESHOLD;
        const delivery = count === 0 || freeByGold || freeByThreshold ? 0 : DELIVERY_FEE;
        const discount = state.promoApplied && subtotal > 0 ? Math.min(Math.round(subtotal * PROMO_RATE), PROMO_CAP) : 0;
        const taxable = Math.max(0, subtotal - discount);
        const tax = Math.round(taxable * TAX_RATE);
        const total = taxable + delivery + tax;
        return { count, subtotal, delivery, discount, tax, total, freeByGold, freeByThreshold };
    }

    function renderMobileCartBar(totals) {
        const shouldShow = totals.count > 0 && !cartDrawer.classList.contains('open');
        mobileCartBar.hidden = !shouldShow;
        document.body.classList.toggle('has-mobile-cart', shouldShow);
        if (shouldShow) {
            mobileCartCount.textContent = `${totals.count} ${totals.count === 1 ? 'item' : 'items'}`;
            mobileCartTotal.textContent = formatINR(totals.total);
        }
    }

    function renderCart() {
        const totals = getCartTotals();
        cartBadge.textContent = String(totals.count);
        renderMobileCartBar(totals);

        if (state.showingReceipt) {
            cartEmptyState.hidden = true;
            cartFilledState.hidden = true;
            cartFooter.hidden = true;
            cartReceipt.hidden = false;
            return;
        }
        cartReceipt.hidden = true;

        if (totals.count === 0) {
            cartEmptyState.hidden = false;
            cartFilledState.hidden = true;
            cartFooter.hidden = true;
            return;
        }

        cartEmptyState.hidden = true;
        cartFilledState.hidden = false;
        cartFooter.hidden = false;

        // Smart free-delivery nudge
        deliveryNudge.classList.remove('unlocked', 'gold-unlocked');
        if (totals.freeByGold) {
            deliveryNudge.classList.add('gold-unlocked');
            deliveryNudgeText.textContent = 'Free delivery unlocked with FoodDrop Gold.';
            nudgeTrack.hidden = true;
        } else if (totals.freeByThreshold) {
            deliveryNudge.classList.add('unlocked');
            deliveryNudgeText.textContent = `Free delivery unlocked (order above ${formatINR(FREE_DELIVERY_THRESHOLD)}).`;
            nudgeTrack.hidden = true;
        } else {
            const left = Math.max(0, FREE_DELIVERY_THRESHOLD - totals.subtotal);
            const pct = Math.min(100, Math.round((totals.subtotal / FREE_DELIVERY_THRESHOLD) * 100));
            deliveryNudgeText.textContent = `Add ${formatINR(left)} more for FREE delivery, or activate Gold below.`;
            nudgeTrack.hidden = false;
            nudgeFill.style.width = `${pct}%`;
        }

        cartItemsList.textContent = '';
        Object.entries(state.cart).forEach(([cartKey, entry]) => {
            const item = ITEM_MAP.get(entry.itemId);
            if (!item || entry.qty <= 0) return;

            const li = document.createElement('li');
            li.className = 'cart-item';
            const img = document.createElement('img');
            img.src = item.img;
            img.alt = item.name;
            const info = document.createElement('div');
            info.className = 'cart-item-info';
            const titleRow = document.createElement('div');
            titleRow.className = 'cart-item-title-row';
            const diet = document.createElement('span');
            diet.className = item.veg ? 'diet-mark veg' : 'diet-mark';
            diet.setAttribute('aria-hidden', 'true');
            const title = document.createElement('span');
            title.className = 'cart-item-title';
            title.textContent = item.name;
            titleRow.append(diet, title);

            const sub = document.createElement('p');
            sub.className = 'cart-item-sub';
            const addonsTxt = entry.addonLabels && entry.addonLabels.length ? `${entry.addonLabels.join(', ')} \u00B7 ` : '';
            sub.textContent = `${addonsTxt}${formatINR(entry.unitPrice)} each`;
            info.append(titleRow, sub, createStepperElement(cartKey, entry.qty));

            const actions = document.createElement('div');
            actions.className = 'cart-item-actions';
            const lineTotal = document.createElement('span');
            lineTotal.className = 'cart-item-total';
            lineTotal.textContent = formatINR(entry.unitPrice * entry.qty);
            const removeBtn = document.createElement('button');
            removeBtn.type = 'button';
            removeBtn.className = 'remove-item-btn';
            removeBtn.textContent = 'Remove';
            removeBtn.addEventListener('click', () => removeCartEntry(cartKey));
            actions.append(lineTotal, removeBtn);

            li.append(img, info, actions);
            cartItemsList.appendChild(li);
        });

        billSubtotal.textContent = formatINR(totals.subtotal);
        if (totals.freeByGold) {
            billDelivery.textContent = 'FREE (Gold)';
            billDelivery.className = 'bill-free';
        } else if (totals.freeByThreshold) {
            billDelivery.textContent = 'FREE';
            billDelivery.className = 'bill-free';
        } else {
            billDelivery.textContent = formatINR(totals.delivery);
            billDelivery.className = '';
        }

        if (state.promoApplied && totals.discount > 0) {
            billDiscountRow.hidden = false;
            billDiscount.textContent = `\u2212${formatINR(totals.discount)}`;
            promoInput.value = PROMO_CODE;
            promoApplyBtn.textContent = 'Remove';
        } else {
            billDiscountRow.hidden = true;
            promoApplyBtn.textContent = 'Apply';
        }

        billTax.textContent = formatINR(totals.tax);
        billTotal.textContent = formatINR(totals.total);
        placeOrderTotal.textContent = formatINR(totals.total);
    }

    function openCart() {
        closeMobileNav();
        cartScrim.hidden = false;
        cartDrawer.classList.add('open');
        cartDrawer.setAttribute('aria-hidden', 'false');
        cartToggleBtn.setAttribute('aria-expanded', 'true');
        renderMobileCartBar(getCartTotals());
        syncBodyScroll();
        cartCloseBtn.focus();
    }

    function closeCart() {
        cartDrawer.classList.remove('open');
        cartDrawer.setAttribute('aria-hidden', 'true');
        cartToggleBtn.setAttribute('aria-expanded', 'false');
        cartScrim.hidden = true;
        renderMobileCartBar(getCartTotals());
        syncBodyScroll();
    }

    cartToggleBtn.addEventListener('click', openCart);
    mobileCartBar.addEventListener('click', openCart);
    cartCloseBtn.addEventListener('click', closeCart);
    cartScrim.addEventListener('click', closeCart);
    document.getElementById('cart-browse-btn').addEventListener('click', () => { closeCart(); scrollToMenu(); });

    // Payment method selector
    document.querySelectorAll('.payment-pill').forEach((pill) => {
        pill.addEventListener('click', () => {
            state.paymentMethod = pill.dataset.payment || 'UPI';
            document.querySelectorAll('.payment-pill').forEach((p) => {
                const active = p === pill;
                p.classList.toggle('active', active);
                p.setAttribute('aria-checked', String(active));
            });
        });
    });

    // Live 4-step order tracker
    function renderTrackerStep() {
        const steps = document.querySelectorAll('#order-tracker .tracker-step');
        steps.forEach((li, idx) => {
            li.classList.toggle('done', idx < state.trackerStep);
            li.classList.toggle('active', idx === state.trackerStep);
        });
        const meta = TRACKER_STATUSES[state.trackerStep] || TRACKER_STATUSES[0];
        trackerHeadline.textContent = meta.headline;
        const advBtn = document.getElementById('tracker-advance-btn');
        if (advBtn) advBtn.hidden = state.trackerStep >= 3;
    }

    function stopTracker() {
        if (state.trackerTimer) {
            clearInterval(state.trackerTimer);
            state.trackerTimer = null;
        }
    }

    function startTracker() {
        stopTracker();
        state.trackerStep = 0;
        renderTrackerStep();
        if (!prefersReducedMotion) {
            state.trackerTimer = setInterval(() => {
                if (state.trackerStep >= 3) {
                    stopTracker();
                    return;
                }
                state.trackerStep += 1;
                renderTrackerStep();
            }, 3800);
        }
    }

    document.getElementById('tracker-advance-btn').addEventListener('click', () => {
        if (state.trackerStep < 3) {
            state.trackerStep += 1;
            renderTrackerStep();
            if (state.trackerStep === 3) stopTracker();
        }
    });

    document.getElementById('receipt-done-btn').addEventListener('click', () => {
        stopTracker();
        state.showingReceipt = false;
        renderCart();
        closeCart();
    });

    promoApplyBtn.addEventListener('click', () => {
        if (state.promoApplied) {
            state.promoApplied = false;
            writeStorage(STORAGE_KEYS.promo, false);
            promoInput.value = '';
            promoFeedback.textContent = 'Promo removed.';
            promoFeedback.className = 'promo-feedback';
            renderCart();
            return;
        }
        const code = promoInput.value.trim().toUpperCase();
        if (code === PROMO_CODE) {
            state.promoApplied = true;
            writeStorage(STORAGE_KEYS.promo, true);
            promoFeedback.textContent = 'GOLD30 applied \u2014 30% off up to \u20B9150.';
            promoFeedback.className = 'promo-feedback success';
            showToast('Promo GOLD30 applied.');
            renderCart();
        } else {
            promoFeedback.textContent = 'Try promo code GOLD30 for 30% off (up to \u20B9150).';
            promoFeedback.className = 'promo-feedback error';
        }
    });

    document.getElementById('place-order-btn').addEventListener('click', () => {
        const totals = getCartTotals();
        if (totals.count === 0) return;

        const orderId = `FD-${Math.floor(10000 + Math.random() * 90000)}`;
        const eta = adjustedEta(26);
        const itemsSnapshot = Object.values(state.cart).map((entry) => {
            const item = ITEM_MAP.get(entry.itemId);
            return {
                itemId: entry.itemId,
                name: item ? item.name : entry.itemId,
                qty: entry.qty,
                unitPrice: entry.unitPrice,
                addonIds: entry.addonIds || [],
                addonLabels: entry.addonLabels || [],
            };
        });

        // Save to local order history for Order History & Reorder on login.html
        const existingOrders = readStorage(STORAGE_KEYS.orders, []);
        const nextOrders = Array.isArray(existingOrders) ? existingOrders : [];
        nextOrders.unshift({
            id: orderId,
            email: state.user && state.user.email ? state.user.email.toLowerCase() : 'guest',
            name: state.user ? state.user.name : 'Guest',
            city: state.city,
            paymentMethod: state.paymentMethod,
            items: itemsSnapshot,
            subtotal: totals.subtotal,
            delivery: totals.delivery,
            discount: totals.discount,
            tax: totals.tax,
            total: totals.total,
            placedAt: new Date().toISOString(),
        });
        writeStorage(STORAGE_KEYS.orders, nextOrders.slice(0, 25));

        receiptIdEl.textContent = orderId;
        receiptSummaryEl.textContent = `${totals.count} ${totals.count === 1 ? 'item' : 'items'} \u00B7 ${formatINR(totals.total)} via ${state.paymentMethod} \u00B7 ETA ${eta}\u2013${eta + 8} min to ${state.city}.`;

        state.cart = {};
        state.promoApplied = false;
        state.showingReceipt = true;
        saveCart();
        writeStorage(STORAGE_KEYS.promo, false);
        promoInput.value = '';
        promoFeedback.textContent = '';

        renderDishes();
        renderCart();
        startTracker();
        showToast(`Order ${orderId} confirmed!`);
    });

    // ===== REMEMBERED USER NAV =====
    function renderAuthNav() {
        const signedIn = Boolean(state.user && state.user.name);
        authNavLogin.hidden = signedIn;
        authNavSignup.hidden = signedIn;
        authNavUser.hidden = !signedIn;
        if (signedIn) {
            const firstName = state.user.name.trim().split(/\s+/)[0];
            userAvatar.textContent = firstName.charAt(0).toUpperCase();
            userNameLabel.textContent = firstName;
            userDropdownName.textContent = state.user.name;
            userDropdownEmail.textContent = state.user.email || '';
            userDropdownRemember.textContent = state.user.remembered ? 'Remembered on this browser' : 'Active for this session';
            if (heroEyebrow) heroEyebrow.textContent = `Welcome back, ${firstName}`;
        } else if (heroEyebrow) {
            heroEyebrow.textContent = 'Curated dining, delivered hot';
        }
    }

    if (userMenuBtn) {
        userMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const open = userMenuWrap.classList.toggle('open');
            userMenuBtn.setAttribute('aria-expanded', String(open));
        });
    }

    const userSignoutBtn = document.getElementById('user-signout-btn');
    if (userSignoutBtn) {
        userSignoutBtn.addEventListener('click', () => {
            const name = state.user ? state.user.name : 'Account';
            state.user = null;
            try { window.localStorage.removeItem(STORAGE_KEYS.user); } catch {}
            try { window.sessionStorage.removeItem(STORAGE_KEYS.user); } catch {}
            userMenuWrap.classList.remove('open');
            userMenuBtn.setAttribute('aria-expanded', 'false');
            renderAuthNav();
            renderDishes();
            closeMobileNav();
            showToast(`Signed out from ${name}. We'll remember your email next time.`);
        });
    }

    // ===== INFO MODAL =====
    function openInfoModal(key) {
        const entry = INFO_CONTENT[key];
        if (!entry) return;
        infoTitle.textContent = entry.title;
        infoBody.textContent = entry.body;
        infoModal.hidden = false;
        syncBodyScroll();
        document.getElementById('info-close-btn').focus();
    }

    function closeInfoModal() {
        infoModal.hidden = true;
        syncBodyScroll();
    }

    document.querySelectorAll('.footer-link-btn[data-info]').forEach((btn) => {
        btn.addEventListener('click', () => openInfoModal(btn.dataset.info));
    });
    document.getElementById('google-play-btn').addEventListener('click', () => openInfoModal('store-play'));
    document.getElementById('app-store-btn').addEventListener('click', () => openInfoModal('store-ios'));
    document.getElementById('info-close-btn').addEventListener('click', closeInfoModal);
    document.getElementById('info-action-btn').addEventListener('click', closeInfoModal);
    infoModal.addEventListener('click', (e) => {
        if (e.target === infoModal) closeInfoModal();
    });

    // Global Escape
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (!dishModal.hidden) closeDishModal();
        else if (!infoModal.hidden) closeInfoModal();
        else if (cartDrawer.classList.contains('open')) closeCart();
        else if (userMenuWrap && userMenuWrap.classList.contains('open')) {
            userMenuWrap.classList.remove('open');
            userMenuBtn.setAttribute('aria-expanded', 'false');
        } else if (nav.classList.contains('open')) closeMobileNav();
        else {
            cityPicker.classList.remove('open');
            cityBtn.setAttribute('aria-expanded', 'false');
            suggestionsBox.classList.remove('active');
        }
    });

    // ===== APP LINK VALIDATION =====
    const appFeedback = document.getElementById('app-feedback');
    document.getElementById('app-link-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const raw = document.getElementById('phone-input').value;
        let digits = raw.replace(/\D/g, '');
        if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
        if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
        if (/^[6-9]\d{9}$/.test(digits)) {
            appFeedback.textContent = `Demo link queued for +91 ${digits.slice(0, 5)} ${digits.slice(5)}.`;
            appFeedback.className = 'app-feedback success';
            showToast(`Download link preview sent to +91 ${digits}.`);
        } else {
            appFeedback.textContent = 'Enter a valid 10-digit Indian mobile number starting with 6\u20139.';
            appFeedback.className = 'app-feedback error';
            showToast('Please enter a valid 10-digit mobile number.');
        }
    });

    // ===== SCROLL REVEAL & COUNTERS =====
    const animElements = document.querySelectorAll('[data-animate]');
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        animElements.forEach((el) => el.classList.add('animated'));
    } else {
        const animObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const delay = parseInt(entry.target.dataset.delay || '0', 10);
                setTimeout(() => entry.target.classList.add('animated'), delay);
                animObserver.unobserve(entry.target);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
        animElements.forEach((el) => animObserver.observe(el));
    }

    function formatStat(target, value) {
        return target >= 1000 ? value.toLocaleString('en-IN') : String(value);
    }

    function animateCounter(el, target) {
        if (prefersReducedMotion) {
            el.textContent = formatStat(target, target);
            return;
        }
        const duration = 1400;
        const start = performance.now();
        function tick(now) {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 4);
            const val = p >= 1 ? target : Math.floor(eased * target);
            el.textContent = formatStat(target, val);
            if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
    }

    const statNumbers = document.querySelectorAll('.stat-number');
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        statNumbers.forEach((el) => animateCounter(el, parseInt(el.dataset.count, 10)));
    } else {
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                animateCounter(entry.target, parseInt(entry.target.dataset.count, 10));
                counterObserver.unobserve(entry.target);
            });
        }, { threshold: 0.4 });
        statNumbers.forEach((el) => counterObserver.observe(el));
    }

    // ===== INIT =====
    applyCity(state.city, false);
    renderAuthNav();
    renderGoldState();

    const params = new URLSearchParams(window.location.search);
    const welcomeParam = params.get('welcome');
    if (welcomeParam && state.user && state.user.name) {
        const firstName = state.user.name.split(/\s+/)[0];
        showToast(welcomeParam === 'new' ? `Account created \u2014 welcome to FoodDrop, ${firstName}.` : `Welcome back, ${firstName}.`);
    }
    if (params.get('openCart') === '1') {
        openCart();
        showToast('Previous order loaded into your cart.');
    }
    if (welcomeParam || params.get('openCart')) {
        try {
            window.history.replaceState({}, '', `${window.location.pathname}${window.location.hash}`);
        } catch {}
    }
})();
