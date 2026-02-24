/*
  # Add Sample Product Data

  1. Sample Data
    - Categories: Electronics, Home & Kitchen, Fashion
    - Retailers: Amazon, Best Buy, Walmart, B&H Photo, Target, Newegg
    - Products: Popular electronics and home items
    - Product Retailers: Prices and availability across retailers

  2. Data Structure
    - Real product names and descriptions
    - Actual retailer information
    - Realistic pricing and availability
*/

-- Insert Categories
INSERT INTO categories (name, slug) VALUES
  ('Electronics', 'electronics'),
  ('Home & Kitchen', 'home-kitchen'),
  ('Fashion', 'fashion')
ON CONFLICT (slug) DO NOTHING;

-- Insert Retailers
INSERT INTO retailers (name, logo_url) VALUES
  ('Amazon', 'https://upload.wikimedia.org/wikipedia/commons/4/4a/Amazon_icon.svg'),
  ('Best Buy', 'https://upload.wikimedia.org/wikipedia/commons/d/d4/Best_Buy_logo.svg'),
  ('Walmart', 'https://upload.wikimedia.org/wikipedia/commons/c/ca/Walmart_logo.svg'),
  ('B&H Photo', 'https://upload.wikimedia.org/wikipedia/commons/8/85/B%26H_Photo_Video_Logo.svg'),
  ('Target', 'https://upload.wikimedia.org/wikipedia/commons/9/9a/Target_logo.svg'),
  ('Newegg', 'https://upload.wikimedia.org/wikipedia/commons/e/e8/Newegg_logo.svg')
ON CONFLICT (name) DO NOTHING;

-- Insert Products
DO $$
DECLARE
  electronics_id uuid;
  home_kitchen_id uuid;
  fashion_id uuid;
BEGIN
  SELECT id INTO electronics_id FROM categories WHERE slug = 'electronics';
  SELECT id INTO home_kitchen_id FROM categories WHERE slug = 'home-kitchen';
  SELECT id INTO fashion_id FROM categories WHERE slug = 'fashion';

  -- Electronics Products
  INSERT INTO products (name, description, image_url, category_id) VALUES
    ('Sony WH-1000XM4 Wireless Headphones', 
     'Industry-leading noise canceling with Dual Noise Sensor technology',
     'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop',
     electronics_id),
    ('Apple Watch Series 7', 
     'Always-On Retina display with comprehensive health and fitness features',
     'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=500&fit=crop',
     electronics_id),
    ('Samsung 49" Odyssey G9 Gaming Monitor', 
     'Curved gaming monitor with 240Hz refresh rate and 1ms response time',
     'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=500&h=500&fit=crop',
     electronics_id);

  -- Home & Kitchen Products
  INSERT INTO products (name, description, image_url, category_id) VALUES
    ('Ninja AF101 Air Fryer', 
     '4-quart capacity air fryer with multiple cooking functions',
     'https://images.unsplash.com/photo-1585155770447-2f66e2a397b5?w=500&h=500&fit=crop',
     home_kitchen_id),
    ('KitchenAid Stand Mixer', 
     'Professional 5-quart stand mixer with 10 speeds',
     'https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=500&h=500&fit=crop',
     home_kitchen_id),
    ('Dyson V15 Detect', 
     'Cordless vacuum with laser dust detection',
     'https://images.unsplash.com/photo-1600857062241-98e5dba7f214?w=500&h=500&fit=crop',
     home_kitchen_id);

  -- Fashion Products
  INSERT INTO products (name, description, image_url, category_id) VALUES
    ('Nike Air Max 270', 
     'Lifestyle sneakers with large Air unit in heel',
     'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=500&h=500&fit=crop',
     fashion_id),
    ('Ray-Ban Aviator Classic', 
     'Iconic sunglasses with gold frame and green lenses',
     'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500&h=500&fit=crop',
     fashion_id),
    ('Herschel Little America Backpack', 
     'Classic mountaineering style backpack with modern functionality',
     'https://images.unsplash.com/photo-1525904097878-94fb15835963?w=500&h=500&fit=crop',
     fashion_id);
END $$;

-- Insert Product Retailers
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