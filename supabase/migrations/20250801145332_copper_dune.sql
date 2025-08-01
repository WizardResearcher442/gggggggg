/*
  # Create products table with sample data

  1. New Tables
    - `products`
      - `id` (uuid, primary key)
      - `name` (text)
      - `price` (numeric)
      - `image` (text)
      - `category` (text)
      - `description` (text)
      - `rating` (numeric)
      - `reviews` (integer)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `products` table (if not already enabled)
    - Add policy for public read access (if not already exists)

  3. Sample Data
    - Insert sample products with real images
*/

-- Create products table if it doesn't exist
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  price numeric(10,2) NOT NULL,
  image text NOT NULL,
  category text NOT NULL,
  description text NOT NULL,
  rating numeric(2,1) DEFAULT 0,
  reviews integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS if not already enabled
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_tables 
    WHERE tablename = 'products' 
    AND rowsecurity = true
  ) THEN
    ALTER TABLE products ENABLE ROW LEVEL SECURITY;
  END IF;
END $$;

-- Create policy if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'products' 
    AND policyname = 'Products are viewable by everyone'
  ) THEN
    CREATE POLICY "Products are viewable by everyone"
      ON products
      FOR SELECT
      TO public
      USING (true);
  END IF;
END $$;

-- Insert sample products only if table is empty
INSERT INTO products (name, price, image, category, description, rating, reviews)
SELECT * FROM (VALUES
  ('Wireless Bluetooth Headphones', 79.99, 'https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&w=500', 'Electronics', 'Premium wireless headphones with noise cancellation and 30-hour battery life. Perfect for music lovers and professionals.', 4.5, 128),
  ('Smart Fitness Watch', 199.99, 'https://images.pexels.com/photos/437037/pexels-photo-437037.jpeg?auto=compress&cs=tinysrgb&w=500', 'Electronics', 'Advanced fitness tracking with heart rate monitor, GPS, and smartphone integration. Track your health goals.', 4.3, 89),
  ('Organic Cotton T-Shirt', 29.99, 'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=500', 'Fashion', 'Comfortable and sustainable organic cotton t-shirt. Available in multiple colors and sizes.', 4.7, 156),
  ('Leather Crossbody Bag', 89.99, 'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=500', 'Fashion', 'Stylish genuine leather crossbody bag perfect for everyday use. Multiple compartments for organization.', 4.4, 73),
  ('Ceramic Coffee Mug Set', 34.99, 'https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=500', 'Home', 'Set of 4 handcrafted ceramic mugs. Microwave and dishwasher safe. Perfect for your morning coffee ritual.', 4.6, 92),
  ('Succulent Plant Collection', 24.99, 'https://images.pexels.com/photos/1084199/pexels-photo-1084199.jpeg?auto=compress&cs=tinysrgb&w=500', 'Home', 'Collection of 6 small succulent plants in decorative pots. Low maintenance and perfect for any space.', 4.8, 134),
  ('Yoga Mat Premium', 49.99, 'https://images.pexels.com/photos/3822906/pexels-photo-3822906.jpeg?auto=compress&cs=tinysrgb&w=500', 'Sports', 'Non-slip premium yoga mat with extra cushioning. Eco-friendly materials and carrying strap included.', 4.5, 67),
  ('Resistance Bands Set', 19.99, 'https://images.pexels.com/photos/4162449/pexels-photo-4162449.jpeg?auto=compress&cs=tinysrgb&w=500', 'Sports', 'Complete set of resistance bands for home workouts. Multiple resistance levels and exercise guide included.', 4.2, 45)
) AS v(name, price, image, category, description, rating, reviews)
WHERE NOT EXISTS (SELECT 1 FROM products LIMIT 1);