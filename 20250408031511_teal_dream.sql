/*
  # Add More Categories and Products

  1. New Categories
    - Books
    - Sports
    - Beauty

  2. Additional Products
    - 10+ products per category
    - Realistic descriptions and images
    - Price variations across retailers
*/

-- Add new categories
INSERT INTO categories (name, slug) VALUES
  ('Books', 'books'),
  ('Sports', 'sports'),
  ('Beauty', 'beauty')
ON CONFLICT (slug) DO NOTHING;

-- Add more products
DO $$
DECLARE
  electronics_id uuid;
  home_kitchen_id uuid;
  fashion_id uuid;
  books_id uuid;
  sports_id uuid;
  beauty_id uuid;
BEGIN
  SELECT id INTO electronics_id FROM categories WHERE slug = 'electronics';
  SELECT id INTO home_kitchen_id FROM categories WHERE slug = 'home-kitchen';
  SELECT id INTO fashion_id FROM categories WHERE slug = 'fashion';
  SELECT id INTO books_id FROM categories WHERE slug = 'books';
  SELECT id INTO sports_id FROM categories WHERE slug = 'sports';
  SELECT id INTO beauty_id FROM categories WHERE slug = 'beauty';

  -- More Electronics Products
  INSERT INTO products (name, description, image_url, category_id) VALUES
    ('Dell XPS 13 Laptop', 'Premium ultrabook with InfinityEdge display', 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500&h=500&fit=crop', electronics_id),
    ('iPad Pro 12.9"', 'Powerful tablet with M1 chip and Liquid Retina XDR display', 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500&h=500&fit=crop', electronics_id),
    ('Sony A7 III', 'Full-frame mirrorless camera with advanced features', 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500&h=500&fit=crop', electronics_id),
    ('LG C1 OLED TV', '65-inch 4K OLED TV with perfect blacks', 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=500&h=500&fit=crop', electronics_id),
    ('Bose QuietComfort 35 II', 'Wireless noise-cancelling headphones', 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=500&h=500&fit=crop', electronics_id),
    ('Nintendo Switch OLED', 'Gaming console with vibrant OLED display', 'https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?w=500&h=500&fit=crop', electronics_id),
    ('Canon EOS R5', 'Professional mirrorless camera with 8K video', 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=500&h=500&fit=crop', electronics_id);

  -- More Home & Kitchen Products
  INSERT INTO products (name, description, image_url, category_id) VALUES
    ('Instant Pot Duo', 'Multi-functional pressure cooker', 'https://images.unsplash.com/photo-1595113316349-9fa4eb24f884?w=500&h=500&fit=crop', home_kitchen_id),
    ('Vitamix 5200 Blender', 'Professional-grade blender for smooth results', 'https://images.unsplash.com/photo-1570275239925-4af0aa537617?w=500&h=500&fit=crop', home_kitchen_id),
    ('Nespresso VertuoPlus', 'Premium coffee and espresso maker', 'https://images.unsplash.com/photo-1517914309068-900c5bca33b6?w=500&h=500&fit=crop', home_kitchen_id),
    ('iRobot Roomba i3+', 'Self-emptying robot vacuum', 'https://images.unsplash.com/photo-1629143506239-84ae3b6f1f3f?w=500&h=500&fit=crop', home_kitchen_id),
    ('Le Creuset Dutch Oven', 'Enameled cast iron cookware', 'https://images.unsplash.com/photo-1593546421795-b99a31c4f102?w=500&h=500&fit=crop', home_kitchen_id),
    ('Breville Smart Oven', 'Convection toaster oven with multiple functions', 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=500&h=500&fit=crop', home_kitchen_id),
    ('Philips Air Fryer XXL', 'Large capacity air fryer for family meals', 'https://images.unsplash.com/photo-1594222082000-67e55e74e61e?w=500&h=500&fit=crop', home_kitchen_id);

  -- More Fashion Products
  INSERT INTO products (name, description, image_url, category_id) VALUES
    ('Levi''s 501 Original', 'Classic straight fit jeans', 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500&h=500&fit=crop', fashion_id),
    ('The North Face Jacket', 'Waterproof mountain jacket', 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=500&h=500&fit=crop', fashion_id),
    ('Adidas Ultra Boost', 'Premium running shoes with Boost technology', 'https://images.unsplash.com/photo-1556906781-9a412961c28c?w=500&h=500&fit=crop', fashion_id),
    ('Michael Kors Watch', 'Elegant chronograph watch', 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=500&h=500&fit=crop', fashion_id),
    ('Coach Leather Tote', 'Premium leather tote bag', 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=500&h=500&fit=crop', fashion_id),
    ('Timberland Boots', 'Classic waterproof boots', 'https://images.unsplash.com/photo-1542219550-37153d387c27?w=500&h=500&fit=crop', fashion_id),
    ('Patagonia Fleece', 'Recycled polyester fleece jacket', 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=500&h=500&fit=crop', fashion_id);

  -- Books Products
  INSERT INTO products (name, description, image_url, category_id) VALUES
    ('The Midnight Library', 'Best-selling novel by Matt Haig', 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500&h=500&fit=crop', books_id),
    ('Atomic Habits', 'Self-improvement bestseller', 'https://images.unsplash.com/photo-1589998059171-988d887df646?w=500&h=500&fit=crop', books_id),
    ('Project Hail Mary', 'Sci-fi novel by Andy Weir', 'https://images.unsplash.com/photo-1531988042231-d39a9cc12a9a?w=500&h=500&fit=crop', books_id),
    ('Dune', 'Classic sci-fi epic', 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500&h=500&fit=crop', books_id),
    ('The Psychology of Money', 'Personal finance insights', 'https://images.unsplash.com/photo-1589998059171-988d887df646?w=500&h=500&fit=crop', books_id),
    ('The Thursday Murder Club', 'Mystery novel by Richard Osman', 'https://images.unsplash.com/photo-1531988042231-d39a9cc12a9a?w=500&h=500&fit=crop', books_id),
    ('Where the Crawdads Sing', 'Best-selling novel by Delia Owens', 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500&h=500&fit=crop', books_id);

  -- Sports Products
  INSERT INTO products (name, description, image_url, category_id) VALUES
    ('Wilson Evolution Basketball', 'Official size indoor basketball', 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=500&h=500&fit=crop', sports_id),
    ('Yoga Mat Pro', 'Extra thick exercise mat', 'https://images.unsplash.com/photo-1601925260368-ae2f83cf9b2f?w=500&h=500&fit=crop', sports_id),
    ('Bowflex SelectTech 552', 'Adjustable dumbbells', 'https://images.unsplash.com/photo-1586401100295-7a8096fd231a?w=500&h=500&fit=crop', sports_id),
    ('Nike Mercurial Soccer Cleats', 'Professional soccer boots', 'https://images.unsplash.com/photo-1511886929837-354d827aae26?w=500&h=500&fit=crop', sports_id),
    ('Tennis Racket Pro', 'Professional tennis racket', 'https://images.unsplash.com/photo-1622279457486-62d40a33cc63?w=500&h=500&fit=crop', sports_id),
    ('Golf Club Set', 'Complete set of golf clubs', 'https://images.unsplash.com/photo-1535131749006-b7d58ee825b6?w=500&h=500&fit=crop', sports_id),
    ('Mountain Bike Pro', 'Full suspension mountain bike', 'https://images.unsplash.com/photo-1576435728678-68d0fbf94e91?w=500&h=500&fit=crop', sports_id);

  -- Beauty Products
  INSERT INTO products (name, description, image_url, category_id) VALUES
    ('Dyson Airwrap', 'Complete hair styling system', 'https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=500&h=500&fit=crop', beauty_id),
    ('La Mer Moisturizer', 'Luxury face cream', 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=500&h=500&fit=crop', beauty_id),
    ('Olaplex Hair Treatment', 'Professional hair repair system', 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?w=500&h=500&fit=crop', beauty_id),
    ('SK-II Essence', 'Facial treatment essence', 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=500&h=500&fit=crop', beauty_id),
    ('YSL Rouge Lipstick', 'Luxury matte lipstick', 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=500&h=500&fit=crop', beauty_id),
    ('Drunk Elephant Serum', 'Vitamin C brightening serum', 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=500&h=500&fit=crop', beauty_id),
    ('GHD Hair Straightener', 'Professional hair styling tool', 'https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=500&h=500&fit=crop', beauty_id);

END $$;

-- Add retailer data for new products
DO $$
DECLARE
  product_record RECORD;
  retailer_record RECORD;
  base_price decimal;
BEGIN
  FOR product_record IN SELECT id FROM products LOOP
    base_price := 100 + (random() * 900);
    
    FOR retailer_record IN SELECT id, name FROM retailers LOOP
      INSERT INTO product_retailers (
        product_id,
        retailer_id,
        price,
        delivery_days,
        in_stock,
        url
      ) VALUES (
        product_record.id,
        retailer_record.id,
        base_price + (random() * 50) - 25,
        1 + (random() * 4)::integer,
        random() > 0.1,
        'https://' || lower(replace(retailer_record.name, '&', 'and')) || '.com/product'
      );
    END LOOP;
  END LOOP;
END $$;