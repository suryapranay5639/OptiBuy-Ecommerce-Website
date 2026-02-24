/*
  # Product Management Schema

  1. New Tables
    - `categories`
      - `id` (uuid, primary key)
      - `name` (text, unique)
      - `slug` (text, unique)
      - `created_at` (timestamp)
    
    - `products`
      - `id` (uuid, primary key)
      - `name` (text)
      - `description` (text)
      - `image_url` (text)
      - `category_id` (uuid, foreign key)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `retailers`
      - `id` (uuid, primary key)
      - `name` (text, unique)
      - `logo_url` (text)
      - `created_at` (timestamp)
    
    - `product_retailers`
      - `id` (uuid, primary key)
      - `product_id` (uuid, foreign key)
      - `retailer_id` (uuid, foreign key)
      - `price` (decimal)
      - `delivery_days` (integer)
      - `in_stock` (boolean)
      - `url` (text)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their data
    - Add policies for public read access
*/

-- Create categories table
CREATE TABLE categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- Create products table
CREATE TABLE products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  image_url text,
  category_id uuid REFERENCES categories(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Create retailers table
CREATE TABLE retailers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  logo_url text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE retailers ENABLE ROW LEVEL SECURITY;

-- Create product_retailers table
CREATE TABLE product_retailers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  retailer_id uuid REFERENCES retailers(id) ON DELETE CASCADE,
  price decimal(10,2) NOT NULL,
  delivery_days integer NOT NULL DEFAULT 1,
  in_stock boolean DEFAULT true,
  url text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE product_retailers ENABLE ROW LEVEL SECURITY;

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add updated_at triggers
CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_product_retailers_updated_at
  BEFORE UPDATE ON product_retailers
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- RLS Policies

-- Categories policies
CREATE POLICY "Allow public read access on categories"
  ON categories
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow authenticated users to manage categories"
  ON categories
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Products policies
CREATE POLICY "Allow public read access on products"
  ON products
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow authenticated users to manage products"
  ON products
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Retailers policies
CREATE POLICY "Allow public read access on retailers"
  ON retailers
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow authenticated users to manage retailers"
  ON retailers
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Product retailers policies
CREATE POLICY "Allow public read access on product_retailers"
  ON product_retailers
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow authenticated users to manage product_retailers"
  ON product_retailers
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);