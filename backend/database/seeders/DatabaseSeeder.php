<?php

namespace Database\Seeders;

use App\Models\Address;
use App\Models\Category;
use App\Models\Coupon;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderStatusHistory;
use App\Models\PaymentTransaction;
use App\Models\Product;
use App\Models\ProductOption;
use App\Models\ProductOptionValue;
use App\Models\Reservation;
use App\Models\RestaurantSetting;
use App\Models\Review;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Roles & Permissions
        $permissions = [
            'view_dashboard',
            'manage_categories',
            'manage_products',
            'manage_orders',
            'manage_reservations',
            'manage_coupons',
            'manage_reviews',
            'manage_customers',
            'view_payments',
            'manage_settings',
        ];

        foreach ($permissions as $perm) {
            Permission::firstOrCreate(['name' => $perm, 'guard_name' => 'web']);
        }

        $adminRole = Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']);
        $adminRole->syncPermissions($permissions);

        $staffRole = Role::firstOrCreate(['name' => 'staff', 'guard_name' => 'web']);
        $staffRole->syncPermissions(['view_dashboard', 'manage_orders', 'manage_reservations', 'manage_products', 'manage_reviews']);

        $customerRole = Role::firstOrCreate(['name' => 'customer', 'guard_name' => 'web']);

        // 2. Users
        $admin = User::firstOrCreate(
            ['email' => 'admin@osteria-aurelia.it'],
            [
                'name' => 'Lorenzo Conti',
                'phone' => '+39 06 5550 1001',
                'locale' => 'it',
                'password' => 'Admin123!',
                'email_verified_at' => now(),
                'is_active' => true,
            ]
        );
        $admin->assignRole($adminRole);

        $staff = User::firstOrCreate(
            ['email' => 'staff@osteria-aurelia.it'],
            [
                'name' => 'Giulia Ferraro',
                'phone' => '+39 06 5550 1002',
                'locale' => 'it',
                'password' => 'Staff123!',
                'email_verified_at' => now(),
                'is_active' => true,
            ]
        );
        $staff->assignRole($staffRole);

        $customer = User::firstOrCreate(
            ['email' => 'marco.rossi@example.it'],
            [
                'name' => 'Marco Rossi',
                'phone' => '+39 347 889 2211',
                'locale' => 'it',
                'password' => 'Customer123!',
                'email_verified_at' => now(),
                'is_active' => true,
            ]
        );
        $customer->assignRole($customerRole);

        Address::firstOrCreate(
            ['user_id' => $customer->id, 'label' => 'Casa'],
            [
                'recipient_name' => 'Marco Rossi',
                'phone' => '+39 347 889 2211',
                'street_line_1' => 'Via del Corso 184',
                'street_line_2' => 'Scala B, Interno 4',
                'city' => 'Roma',
                'postal_code' => '00186',
                'country' => 'Italia',
                'delivery_notes' => 'Citofono Rossi',
                'is_default' => true,
            ]
        );

        // 3. Restaurant Settings
        $settings = [
            ['restaurant_name', 'Osteria Aurelia', 'general', 'string'],
            ['restaurant_tagline_it', 'Tradizione Romana & Cucina Contemporanea', 'general', 'string'],
            ['restaurant_tagline_en', 'Roman Tradition & Contemporary Cuisine', 'general', 'string'],
            ['restaurant_phone', '+39 06 8942 5510', 'general', 'string'],
            ['restaurant_email', 'ciao@osteria-aurelia.it', 'general', 'string'],
            ['restaurant_address', 'Via Margutta 48, 00187 Roma, Italia', 'general', 'string'],
            ['currency', 'EUR', 'general', 'string'],
            ['delivery_fee', '3.50', 'orders', 'float'],
            ['free_delivery_threshold', '45.00', 'orders', 'float'],
            ['auto_confirm_cash_orders', '1', 'orders', 'boolean'],
            ['auto_approve_reviews', '0', 'reviews', 'boolean'],
            ['reservation_deposit_enabled', '1', 'reservations', 'boolean'],
            ['reservation_deposit_mode', 'per_guest', 'reservations', 'string'],
            ['reservation_deposit_amount', '10.00', 'reservations', 'float'],
            ['reservation_max_capacity_per_slot', '40', 'reservations', 'integer'],
            ['reservation_refund_policy_it', 'Cancellazione gratuita e rimborso completo fino a 24 ore prima della prenotazione.', 'reservations', 'string'],
            ['reservation_refund_policy_en', 'Free cancellation and full deposit refund up to 24 hours before your reservation.', 'reservations', 'string'],
            ['reservation_time_slots', json_encode(['12:00', '12:30', '13:00', '13:30', '14:00', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00']), 'reservations', 'json'],
            ['opening_hours', json_encode([
                ['day_it' => 'Lunedì', 'day_en' => 'Monday', 'open' => '12:00', 'close' => '23:00', 'closed' => false],
                ['day_it' => 'Martedì', 'day_en' => 'Tuesday', 'open' => '12:00', 'close' => '23:00', 'closed' => false],
                ['day_it' => 'Mercoledì', 'day_en' => 'Wednesday', 'open' => '12:00', 'close' => '23:00', 'closed' => false],
                ['day_it' => 'Giovedì', 'day_en' => 'Thursday', 'open' => '12:00', 'close' => '23:30', 'closed' => false],
                ['day_it' => 'Venerdì', 'day_en' => 'Friday', 'open' => '12:00', 'close' => '23:59', 'closed' => false],
                ['day_it' => 'Sabato', 'day_en' => 'Saturday', 'open' => '12:00', 'close' => '23:59', 'closed' => false],
                ['day_it' => 'Domenica', 'day_en' => 'Sunday', 'open' => '12:00', 'close' => '22:30', 'closed' => false],
            ]), 'hours', 'json'],
            ['special_offers', json_encode([
                [
                    'title_it' => 'Menu Degustazione dello Chef',
                    'title_en' => 'Chef\'s Tasting Menu',
                    'subtitle_it' => '4 portate stagionali con calice di benvenuto',
                    'subtitle_en' => '4 seasonal courses with welcome prosecco',
                    'badge_it' => 'Offerta Esclusiva',
                    'badge_en' => 'Exclusive Offer',
                    'code' => 'BENVENUTO10',
                ],
                [
                    'title_it' => 'Consegna Gratuita oltre €45',
                    'title_en' => 'Free Delivery Over €45',
                    'subtitle_it' => 'Ordina i tuoi piatti preferiti direttamente a casa',
                    'subtitle_en' => 'Order your favorite dishes straight to your door',
                    'badge_it' => 'Delivery',
                    'badge_en' => 'Delivery',
                    'code' => 'AURELIA5',
                ],
            ]), 'content', 'json'],
            ['testimonials', json_encode([
                [
                    'name' => 'Elena Bianchi',
                    'role_it' => 'Critica Gastronomica',
                    'role_en' => 'Food Critic',
                    'rating' => 5,
                    'quote_it' => 'I tonnarelli cacio e pepe con tartufo nero sono tra i migliori mai assaggiati a Roma. Atmosfera intima e servizio impeccabile.',
                    'quote_en' => 'The cacio e pepe tonnarelli with black truffle are among the best I have ever tasted in Rome. Intimate atmosphere and impeccable service.',
                ],
                [
                    'name' => 'James Holloway',
                    'role_it' => 'Ospite da Londra',
                    'role_en' => 'Guest from London',
                    'rating' => 5,
                    'quote_it' => 'Prenotazione semplicissima e tiramisù della casa indimenticabile. Torneremo sicuramente al nostro prossimo viaggio.',
                    'quote_en' => 'Effortless table reservation and an unforgettable house tiramisu. We will definitely return on our next trip.',
                ],
                [
                    'name' => 'Sofia Moretti',
                    'role_it' => 'Cliente Abituale',
                    'role_en' => 'Regular Guest',
                    'rating' => 5,
                    'quote_it' => 'La consegna a domicilio arriva sempre calda e curata nei minimi dettagli, proprio come essere seduti al ristorante.',
                    'quote_en' => 'Delivery always arrives piping hot and curated to perfection, just like dining in the restaurant.',
                ],
            ]), 'content', 'json'],
        ];

        foreach ($settings as [$key, $value, $group, $type]) {
            RestaurantSetting::updateOrCreate(['key' => $key], ['value' => $value, 'group' => $group, 'type' => $type]);
        }

        // 4. Categories
        $categoriesData = [
            ['Antipasti', 'Starters', 'antipasti', 'Piccole creazioni artigianali per iniziare il viaggio.', 'Artisanal small plates to begin your culinary journey.', 'https://images.unsplash.com/photo-1541529086526-db283c563270?auto=format&fit=crop&w=800&q=80', 1],
            ['Primi Piatti', 'First Courses & Pasta', 'primi-piatti', 'Pasta fresca fatta a mano ogni mattina con farine biologiche.', 'Fresh handmade pasta crafted every morning with organic flours.', 'https://images.unsplash.com/photo-1621996346565-e3d5d66418dc?auto=format&fit=crop&w=800&q=80', 2],
            ['Secondi Piatti', 'Main Courses', 'secondi-piatti', 'Carni selezionate, pescato del giorno e cotture lente.', 'Selected cuts, catch of the day, and slow-cooked classics.', 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80', 3],
            ['Pizze Gourmet', 'Gourmet Pizzas', 'pizze-gourmet', 'Impasto a lievitazione 48 ore cotto in forno a legna.', '48-hour slow-fermented dough baked in our wood-fired oven.', 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80', 4],
            ['Dolci', 'Desserts', 'dolci', 'Pasticceria italiana tradizionale rivisitata dallo chef.', 'Traditional Italian pastry reimagined by our pastry chef.', 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=800&q=80', 5],
            ['Vini & Bevande', 'Wines & Beverages', 'vini-bevande', 'Etichette italiane pregiate e cocktail botanici.', 'Fine Italian vintages and botanical aperitifs.', 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=800&q=80', 6],
        ];

        $categories = [];
        foreach ($categoriesData as [$nameIt, $nameEn, $slug, $descIt, $descEn, $img, $order]) {
            $categories[$slug] = Category::firstOrCreate(
                ['slug' => $slug],
                [
                    'name_it' => $nameIt,
                    'name_en' => $nameEn,
                    'description_it' => $descIt,
                    'description_en' => $descEn,
                    'image' => $img,
                    'sort_order' => $order,
                    'is_active' => true,
                ]
            );
        }

        // 5. Products
        $productsData = [
            [
                'cat' => 'antipasti', 'slug' => 'burrata-pugliese-tartufo',
                'name_it' => 'Burrata Pugliese & Tartufo Nero', 'name_en' => 'Apulian Burrata & Black Truffle',
                'desc_it' => 'Burrata artigianale di Andria servita con scaglie di tartufo nero pregiato, pomodorini confit e pane carasau.',
                'desc_en' => 'Artisanal Andria burrata served with shaved black truffle, confit cherry tomatoes, and crisp carasau bread.',
                'ing_it' => 'Burrata DOP, tartufo nero, pomodorini datterini, olio EVO, basilico',
                'ing_en' => 'DOP Burrata, black truffle, datterini tomatoes, extra virgin olive oil, basil',
                'price' => 16.00, 'compare' => 19.00, 'featured' => true, 'best' => true, 'tags' => ['vegetarian', 'gluten-free-option'],
                'img' => 'https://images.unsplash.com/photo-1608897013039-887f21d8c804?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'cat' => 'antipasti', 'slug' => 'bruschetta-pomodoro-basilico',
                'name_it' => 'Bruschetta Classica al Pomodoro', 'name_en' => 'Classic Tomato Bruschetta',
                'desc_it' => 'Pane casereccio tostato a legna con datterini freschi, aglio dolce e olio nuovo della Sabina.',
                'desc_en' => 'Wood-toasted country bread topped with fresh datterini tomatoes, sweet garlic, and Sabina olive oil.',
                'ing_it' => 'Pane di grano duro, pomodorini, basilico, olio EVO, sale marino',
                'ing_en' => 'Durum wheat bread, cherry tomatoes, basil, EVOO, sea salt',
                'price' => 9.50, 'compare' => null, 'featured' => false, 'best' => false, 'tags' => ['vegan'],
                'img' => 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'cat' => 'primi-piatti', 'slug' => 'tonnarelli-cacio-e-pepe',
                'name_it' => 'Tonnarelli Cacio e Pepe', 'name_en' => 'Tonnarelli Cacio e Pepe',
                'desc_it' => 'Pasta fresca trafilata al bronzo mantecata con Pecorino Romano DOP 24 mesi e pepe nero Tellicherry tostato.',
                'desc_en' => 'Fresh bronze-extruded pasta emulsified with 24-month Pecorino Romano DOP and toasted Tellicherry black pepper.',
                'ing_it' => 'Semola di grano duro, uova fresche, Pecorino Romano DOP, pepe nero',
                'ing_en' => 'Durum semolina, fresh eggs, Pecorino Romano DOP, black pepper',
                'price' => 18.00, 'compare' => null, 'featured' => true, 'best' => true, 'tags' => ['vegetarian'],
                'img' => 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'cat' => 'primi-piatti', 'slug' => 'tagliatelle-ragu-chianina',
                'name_it' => 'Tagliatelle al Ragù di Chianina', 'name_en' => 'Tagliatelle with Chianina Beef Ragu',
                'desc_it' => 'Tagliatelle all\'uovo fatte a mano con ragù bianco di Chianina cotto lentamente per 6 ore al vino rosso.',
                'desc_en' => 'Handmade egg tagliatelle with slow-braised 6-hour Chianina beef ragu and red wine reduction.',
                'ing_it' => 'Farina 00, uova, carne Chianina IGP, sedano, carota, cipolla, vino Chianti',
                'ing_en' => '00 flour, eggs, Chianina IGP beef, mirepoix, Chianti wine',
                'price' => 21.00, 'compare' => 24.00, 'featured' => true, 'best' => true, 'tags' => [],
                'img' => 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'cat' => 'primi-piatti', 'slug' => 'risotto-zafferano-ossobuco',
                'name_it' => 'Risotto allo Zafferano & Midollo', 'name_en' => 'Saffron Risotto Milanese Style',
                'desc_it' => 'Riso Carnaroli Acquerello mantecato con pistilli di zafferano dell\'Aquila e Parmigiano Reggiano 36 mesi.',
                'desc_en' => 'Acquerello Carnaroli rice creamed with L\'Aquila saffron threads and 36-month Parmigiano Reggiano.',
                'ing_it' => 'Riso Carnaroli, zafferano DOP, burro d\'alpeggio, Parmigiano Reggiano',
                'ing_en' => 'Carnaroli rice, DOP saffron, mountain butter, Parmigiano Reggiano',
                'price' => 22.00, 'compare' => null, 'featured' => false, 'best' => true, 'tags' => ['gluten-free'],
                'img' => 'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'cat' => 'secondi-piatti', 'slug' => 'tagliata-manzo-rosmarino',
                'name_it' => 'Tagliata di Manzo al Rosmarino', 'name_en' => 'Rosemary Grilled Beef Tagliata',
                'desc_it' => 'Controfiletto alla griglia su letto di rucola selvatica, scaglie di Grana Padano e riduzione di aceto balsamico.',
                'desc_en' => 'Chargrilled sirloin over wild arugula, Grana Padano shavings, and aged balsamic reduction.',
                'ing_it' => 'Controfiletto di manzo, rucola, Grana Padano, aceto balsamico IGP, rosmarino',
                'ing_en' => 'Beef sirloin, wild arugula, Grana Padano, IGP balsamic vinegar, rosemary',
                'price' => 28.00, 'compare' => null, 'featured' => true, 'best' => true, 'tags' => ['gluten-free'],
                'img' => 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'cat' => 'secondi-piatti', 'slug' => 'branzino-crosta-erbe',
                'name_it' => 'Branzino in Crosta di Erbe', 'name_en' => 'Herb-Crusted Mediterranean Sea Bass',
                'desc_it' => 'Filetto di branzino pescato all\'amo con capperi di Pantelleria, olive taggiasche e patate schiacciate.',
                'desc_en' => 'Line-caught sea bass fillet with Pantelleria capers, Taggiasca olives, and crushed olive-oil potatoes.',
                'ing_it' => 'Branzino fresco, olive taggiasche, capperi, timo, patate',
                'ing_en' => 'Fresh sea bass, Taggiasca olives, capers, thyme, potatoes',
                'price' => 26.50, 'compare' => null, 'featured' => false, 'best' => false, 'tags' => ['gluten-free'],
                'img' => 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'cat' => 'pizze-gourmet', 'slug' => 'pizza-margherita-bufala',
                'name_it' => 'Margherita alla Bufala Campana', 'name_en' => 'Bufala Campana Margherita Pizza',
                'desc_it' => 'Pomodoro San Marzano DOP, mozzarella di bufala campana fresca a crudo e basilico biologico.',
                'desc_en' => 'San Marzano DOP tomato, fresh Campania buffalo mozzarella added post-bake, and organic basil.',
                'ing_it' => 'Farina Tipo 1, San Marzano DOP, Mozzarella di Bufala DOP, basilico, olio EVO',
                'ing_en' => 'Type 1 flour, San Marzano DOP, Buffalo Mozzarella DOP, basil, EVOO',
                'price' => 14.50, 'compare' => null, 'featured' => true, 'best' => true, 'tags' => ['vegetarian'],
                'img' => 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'cat' => 'pizze-gourmet', 'slug' => 'pizza-diavola-calabrese',
                'name_it' => 'Diavola & \'Nduja di Spilinga', 'name_en' => 'Spicy Calabrian \'Nduja Pizza',
                'desc_it' => 'Fior di latte, salame piccante artigianale, \'nduja di Spilinga e miele millefiori.',
                'desc_en' => 'Fior di latte mozzarella, artisanal spicy salami, Spilinga \'nduja, and wildflower honey drizzle.',
                'ing_it' => 'Fior di latte, pomodoro, salame piccante, \'nduja, miele',
                'ing_en' => 'Fior di latte, tomato, spicy salami, \'nduja, honey',
                'price' => 16.50, 'compare' => null, 'featured' => false, 'best' => false, 'tags' => [],
                'img' => 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'cat' => 'dolci', 'slug' => 'tiramisu-classico-aurelia',
                'name_it' => 'Tiramisù Classico della Casa', 'name_en' => 'Signature House Tiramisu',
                'desc_it' => 'Savoiardi artigianali inzuppati in espresso 100% Arabica, crema al mascarpone e cacao Valrhona.',
                'desc_en' => 'Artisanal ladyfingers soaked in 100% Arabica espresso, silky mascarpone cream, and Valrhona cocoa.',
                'ing_it' => 'Mascarpone fresco, uova, caffè espresso, savoiardi, cacao amaro',
                'ing_en' => 'Fresh mascarpone, eggs, espresso, ladyfingers, dark cocoa',
                'price' => 9.00, 'compare' => null, 'featured' => true, 'best' => true, 'tags' => ['vegetarian'],
                'img' => 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'cat' => 'dolci', 'slug' => 'panna-cotta-frutti-bosco',
                'name_it' => 'Panna Cotta alla Vaniglia Bourbon', 'name_en' => 'Bourbon Vanilla Panna Cotta',
                'desc_it' => 'Panna cotta vellutata con composta calda di frutti di bosco e crumble alle mandorle.',
                'desc_en' => 'Silky Bourbon vanilla panna cotta with warm wild berry compote and almond crumble.',
                'ing_it' => 'Panna fresca, bacca di vaniglia, frutti di bosco, mandorle',
                'ing_en' => 'Fresh cream, vanilla bean, wild berries, almonds',
                'price' => 8.50, 'compare' => null, 'featured' => false, 'best' => false, 'tags' => ['vegetarian', 'gluten-free'],
                'img' => 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'cat' => 'vini-bevande', 'slug' => 'chianti-classico-riserva',
                'name_it' => 'Chianti Classico Riserva DOCG (750ml)', 'name_en' => 'Chianti Classico Riserva DOCG (750ml)',
                'desc_it' => 'Rosso strutturato della Toscana con note di ciliegia matura, viola e spezie dolci.',
                'desc_en' => 'Structured Tuscan red with notes of ripe cherry, violet, and sweet spice.',
                'ing_it' => '100% Sangiovese', 'ing_en' => '100% Sangiovese',
                'price' => 36.00, 'compare' => 42.00, 'featured' => false, 'best' => false, 'tags' => ['vegan', 'gluten-free'],
                'img' => 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=900&q=80',
            ],
        ];

        $seededProducts = [];
        foreach ($productsData as $idx => $p) {
            $product = Product::firstOrCreate(
                ['slug' => $p['slug']],
                [
                    'category_id' => $categories[$p['cat']]->id,
                    'name_it' => $p['name_it'],
                    'name_en' => $p['name_en'],
                    'description_it' => $p['desc_it'],
                    'description_en' => $p['desc_en'],
                    'ingredients_it' => $p['ing_it'],
                    'ingredients_en' => $p['ing_en'],
                    'price' => $p['price'],
                    'compare_at_price' => $p['compare'],
                    'image' => $p['img'],
                    'is_available' => true,
                    'is_featured' => $p['featured'],
                    'is_bestseller' => $p['best'],
                    'preparation_time_minutes' => 20,
                    'dietary_tags' => $p['tags'],
                    'sort_order' => $idx + 1,
                ]
            );
            $seededProducts[] = $product;

            if ($product->options()->count() === 0) {
                if ($p['cat'] === 'primi-piatti') {
                    $opt = ProductOption::create([
                        'product_id' => $product->id,
                        'name_it' => 'Formato & Cottura',
                        'name_en' => 'Portion & Style',
                        'type' => 'single',
                        'is_required' => true,
                        'sort_order' => 1,
                    ]);
                    ProductOptionValue::create(['product_option_id' => $opt->id, 'name_it' => 'Porzione Classica', 'name_en' => 'Classic Portion', 'price_modifier' => 0, 'is_default' => true, 'sort_order' => 1]);
                    ProductOptionValue::create(['product_option_id' => $opt->id, 'name_it' => 'Porzione Abbondante (+30%)', 'name_en' => 'Generous Portion (+30%)', 'price_modifier' => 4.50, 'is_default' => false, 'sort_order' => 2]);

                    $extra = ProductOption::create([
                        'product_id' => $product->id,
                        'name_it' => 'Extra Gourmet',
                        'name_en' => 'Gourmet Add-ons',
                        'type' => 'multiple',
                        'is_required' => false,
                        'sort_order' => 2,
                    ]);
                    ProductOptionValue::create(['product_option_id' => $extra->id, 'name_it' => 'Scaglie di Tartufo Nero', 'name_en' => 'Shaved Black Truffle', 'price_modifier' => 6.00, 'sort_order' => 1]);
                    ProductOptionValue::create(['product_option_id' => $extra->id, 'name_it' => 'Extra Pecorino DOP', 'name_en' => 'Extra Pecorino DOP', 'price_modifier' => 2.00, 'sort_order' => 2]);
                } elseif ($p['cat'] === 'pizze-gourmet') {
                    $opt = ProductOption::create([
                        'product_id' => $product->id,
                        'name_it' => 'Scelta Impasto',
                        'name_en' => 'Dough Selection',
                        'type' => 'single',
                        'is_required' => true,
                        'sort_order' => 1,
                    ]);
                    ProductOptionValue::create(['product_option_id' => $opt->id, 'name_it' => 'Impasto Classico 48h', 'name_en' => 'Classic 48h Dough', 'price_modifier' => 0, 'is_default' => true, 'sort_order' => 1]);
                    ProductOptionValue::create(['product_option_id' => $opt->id, 'name_it' => 'Impasto Senza Glutine', 'name_en' => 'Gluten-Free Dough', 'price_modifier' => 3.00, 'sort_order' => 2]);
                }
            }
        }

        // 6. Coupons
        Coupon::firstOrCreate(
            ['code' => 'BENVENUTO10'],
            [
                'type' => 'percentage',
                'value' => 10.00,
                'min_order_amount' => 15.00,
                'max_discount_amount' => 25.00,
                'usage_limit' => 500,
                'is_active' => true,
                'description_it' => '10% di sconto sul tuo ordine',
                'description_en' => '10% off your order',
            ]
        );
        Coupon::firstOrCreate(
            ['code' => 'AURELIA5'],
            [
                'type' => 'fixed',
                'value' => 5.00,
                'min_order_amount' => 30.00,
                'usage_limit' => 300,
                'is_active' => true,
                'description_it' => '€5 di sconto su ordini da €30',
                'description_en' => '€5 off orders over €30',
            ]
        );

        // 7. Sample Orders & Reviews for realistic initial dashboard & product pages
        if (Order::count() === 0 && count($seededProducts) >= 4) {
            $order1 = Order::create([
                'order_number' => 'OA-20260001',
                'user_id' => $customer->id,
                'order_type' => 'delivery',
                'status' => Order::STATUS_COMPLETED,
                'payment_method' => 'stripe_card',
                'payment_status' => 'paid',
                'subtotal' => 43.00,
                'delivery_fee' => 3.50,
                'discount_amount' => 0.00,
                'total' => 46.50,
                'delivery_address_snapshot' => [
                    'label' => 'Casa', 'recipient_name' => 'Marco Rossi', 'phone' => '+39 347 889 2211',
                    'street_line_1' => 'Via del Corso 184', 'city' => 'Roma', 'postal_code' => '00186', 'country' => 'Italia',
                ],
                'confirmed_at' => Carbon::now()->subDays(3),
                'created_at' => Carbon::now()->subDays(3),
            ]);

            OrderItem::create([
                'order_id' => $order1->id,
                'product_id' => $seededProducts[2]->id,
                'product_name_it' => $seededProducts[2]->name_it,
                'product_name_en' => $seededProducts[2]->name_en,
                'unit_price' => 18.00,
                'quantity' => 1,
                'options_total' => 0,
                'line_total' => 18.00,
            ]);
            OrderItem::create([
                'order_id' => $order1->id,
                'product_id' => $seededProducts[0]->id,
                'product_name_it' => $seededProducts[0]->name_it,
                'product_name_en' => $seededProducts[0]->name_en,
                'unit_price' => 16.00,
                'quantity' => 1,
                'options_total' => 0,
                'line_total' => 16.00,
            ]);
            OrderItem::create([
                'order_id' => $order1->id,
                'product_id' => $seededProducts[9]->id,
                'product_name_it' => $seededProducts[9]->name_it,
                'product_name_en' => $seededProducts[9]->name_en,
                'unit_price' => 9.00,
                'quantity' => 1,
                'options_total' => 0,
                'line_total' => 9.00,
            ]);

            OrderStatusHistory::create(['order_id' => $order1->id, 'from_status' => null, 'to_status' => 'confirmed', 'changed_by' => $customer->id, 'note' => 'Order confirmed', 'created_at' => Carbon::now()->subDays(3)]);
            OrderStatusHistory::create(['order_id' => $order1->id, 'from_status' => 'confirmed', 'to_status' => 'completed', 'changed_by' => $admin->id, 'note' => 'Delivered', 'created_at' => Carbon::now()->subDays(3)->addMinutes(45)]);

            PaymentTransaction::create([
                'payable_type' => Order::class,
                'payable_id' => $order1->id,
                'user_id' => $customer->id,
                'provider' => 'stripe',
                'payment_method' => 'stripe_card',
                'amount' => 46.50,
                'currency' => 'eur',
                'status' => 'succeeded',
                'paid_at' => Carbon::now()->subDays(3),
            ]);

            Review::create([
                'user_id' => $customer->id,
                'product_id' => $seededProducts[2]->id,
                'order_id' => $order1->id,
                'rating' => 5,
                'comment' => 'Cremosità perfetta e pepe tostato al punto giusto. Un capolavoro romano.',
                'is_approved' => true,
            ]);

            // Active preparing order
            $order2 = Order::create([
                'order_number' => 'OA-20260002',
                'user_id' => $customer->id,
                'order_type' => 'pickup',
                'status' => Order::STATUS_PREPARING,
                'payment_method' => 'cash_on_pickup',
                'payment_status' => 'pending',
                'subtotal' => 28.00,
                'delivery_fee' => 0.00,
                'discount_amount' => 0.00,
                'total' => 28.00,
                'confirmed_at' => Carbon::now()->subMinutes(15),
                'created_at' => Carbon::now()->subMinutes(20),
            ]);

            OrderItem::create([
                'order_id' => $order2->id,
                'product_id' => $seededProducts[5]->id,
                'product_name_it' => $seededProducts[5]->name_it,
                'product_name_en' => $seededProducts[5]->name_en,
                'unit_price' => 28.00,
                'quantity' => 1,
                'options_total' => 0,
                'line_total' => 28.00,
            ]);

            OrderStatusHistory::create(['order_id' => $order2->id, 'from_status' => null, 'to_status' => 'confirmed', 'changed_by' => $customer->id, 'note' => 'Auto-confirmed', 'created_at' => Carbon::now()->subMinutes(20)]);
            OrderStatusHistory::create(['order_id' => $order2->id, 'from_status' => 'confirmed', 'to_status' => 'preparing', 'changed_by' => $staff->id, 'note' => 'Kitchen started preparation', 'created_at' => Carbon::now()->subMinutes(10)]);
        }

        if (Reservation::count() === 0) {
            Reservation::create([
                'reservation_code' => 'RES-202601',
                'user_id' => $customer->id,
                'customer_name' => 'Marco Rossi',
                'customer_email' => 'marco.rossi@example.it',
                'customer_phone' => '+39 347 889 2211',
                'reservation_date' => Carbon::now()->addDays(2)->format('Y-m-d'),
                'reservation_time' => '20:30',
                'guests_count' => 4,
                'status' => 'confirmed',
                'deposit_amount' => 40.00,
                'deposit_status' => 'paid',
                'special_requests' => 'Tavolo vicino alla finestra, per favore.',
                'confirmed_at' => now(),
            ]);
        }
    }
}
