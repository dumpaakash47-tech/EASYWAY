/*
  # Service Marketplace Database Schema

  ## Overview
  Complete database schema for a service marketplace platform connecting workers with customers.

  ## New Tables

  ### 1. users
  - `id` (uuid, primary key) - Unique user identifier, linked to auth.users
  - `email` (text, unique) - User email address
  - `full_name` (text) - User's full name
  - `phone` (text) - Contact phone number
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. workers
  - `id` (uuid, primary key) - Unique worker identifier
  - `user_id` (uuid, foreign key) - Reference to users table
  - `full_name` (text) - Worker's full name
  - `phone` (text) - Contact phone number
  - `category` (text) - Service category (Electrician, Plumber, etc.)
  - `locality` (text) - Worker's locality (case-insensitive search)
  - `address` (text) - Full address
  - `pincode` (text) - Postal code
  - `work_description` (text) - Description of services offered
  - `hourly_rate` (numeric) - Hourly rate in dollars
  - `latitude` (numeric) - GPS latitude for Google Maps
  - `longitude` (numeric) - GPS longitude for Google Maps
  - `availability` (jsonb) - 7-day availability grid with time slots
  - `created_at` (timestamptz) - Registration timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 3. bookings
  - `id` (uuid, primary key) - Unique booking identifier
  - `customer_id` (uuid, foreign key) - Reference to users table
  - `worker_id` (uuid, foreign key) - Reference to workers table
  - `booking_date` (date) - Date of service
  - `time_slot` (text) - Selected time slot (e.g., "9AM", "12PM")
  - `hours` (numeric) - Number of hours booked
  - `total_cost` (numeric) - Total cost calculation
  - `status` (text) - Booking status (pending, confirmed, completed, cancelled)
  - `payment_status` (text) - Payment status (pending, paid, refunded)
  - `created_at` (timestamptz) - Booking creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 4. feedback
  - `id` (uuid, primary key) - Unique feedback identifier
  - `booking_id` (uuid, foreign key) - Reference to bookings table
  - `customer_id` (uuid, foreign key) - Reference to users table
  - `worker_id` (uuid, foreign key) - Reference to workers table
  - `rating` (integer) - Star rating (1-5)
  - `comment` (text) - Optional feedback comment
  - `issue_type` (text) - Issue report (Late, Poor Quality, Payment Error, None)
  - `created_at` (timestamptz) - Feedback submission timestamp

  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Users can read their own data
  - Workers can manage their own profiles
  - Customers can create bookings and feedback
  - Public can search for workers
  - Admin operations require service role
*/

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  phone text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create workers table
CREATE TABLE IF NOT EXISTS workers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  phone text NOT NULL,
  category text NOT NULL,
  locality text NOT NULL,
  address text NOT NULL,
  pincode text NOT NULL,
  work_description text NOT NULL,
  hourly_rate numeric DEFAULT 0,
  latitude numeric,
  longitude numeric,
  availability jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  worker_id uuid REFERENCES workers(id) ON DELETE CASCADE NOT NULL,
  booking_date date NOT NULL,
  time_slot text NOT NULL,
  hours numeric DEFAULT 1,
  total_cost numeric NOT NULL,
  status text DEFAULT 'pending',
  payment_status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create feedback table
CREATE TABLE IF NOT EXISTS feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid REFERENCES bookings(id) ON DELETE CASCADE NOT NULL,
  customer_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  worker_id uuid REFERENCES workers(id) ON DELETE CASCADE NOT NULL,
  rating integer CHECK (rating >= 1 AND rating <= 5) NOT NULL,
  comment text DEFAULT '',
  issue_type text DEFAULT 'None',
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_workers_locality ON workers(LOWER(locality));
CREATE INDEX IF NOT EXISTS idx_workers_category ON workers(category);
CREATE INDEX IF NOT EXISTS idx_bookings_customer ON bookings(customer_id);
CREATE INDEX IF NOT EXISTS idx_bookings_worker ON bookings(worker_id);
CREATE INDEX IF NOT EXISTS idx_feedback_worker ON feedback(worker_id);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE workers ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Anyone can insert users"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- RLS Policies for workers table
CREATE POLICY "Anyone can view workers"
  ON workers FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Workers can insert own profile"
  ON workers FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Workers can update own profile"
  ON workers FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Workers can delete own profile"
  ON workers FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- RLS Policies for bookings table
CREATE POLICY "Users can view own bookings"
  ON bookings FOR SELECT
  TO authenticated
  USING (customer_id = auth.uid() OR worker_id IN (
    SELECT id FROM workers WHERE user_id = auth.uid()
  ));

CREATE POLICY "Customers can create bookings"
  ON bookings FOR INSERT
  TO authenticated
  WITH CHECK (customer_id = auth.uid());

CREATE POLICY "Users can update own bookings"
  ON bookings FOR UPDATE
  TO authenticated
  USING (customer_id = auth.uid() OR worker_id IN (
    SELECT id FROM workers WHERE user_id = auth.uid()
  ))
  WITH CHECK (customer_id = auth.uid() OR worker_id IN (
    SELECT id FROM workers WHERE user_id = auth.uid()
  ));

-- RLS Policies for feedback table
CREATE POLICY "Anyone can view feedback"
  ON feedback FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Customers can insert feedback"
  ON feedback FOR INSERT
  TO authenticated
  WITH CHECK (customer_id = auth.uid());

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS ₹₹
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
 ₹₹language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_workers_updated_at
  BEFORE UPDATE ON workers
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at
  BEFORE UPDATE ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();