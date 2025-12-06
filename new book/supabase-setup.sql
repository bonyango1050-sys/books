-- Create books table
CREATE TABLE IF NOT EXISTS books (
    id BIGSERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    category TEXT NOT NULL,
    year INTEGER,
    pages INTEGER DEFAULT 0,
    description TEXT,
    filename TEXT NOT NULL,
    file_url TEXT,
    cover_url TEXT,
    uploader_email TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    views INTEGER DEFAULT 0,
    downloads INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create feedback table
CREATE TABLE IF NOT EXISTS feedback (
    id BIGSERIAL PRIMARY KEY,
    category TEXT NOT NULL,
    subject TEXT NOT NULL,
    details TEXT NOT NULL,
    email TEXT NOT NULL,
    priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    status TEXT DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'in_progress', 'resolved')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_books_category ON books(category);
CREATE INDEX IF NOT EXISTS idx_books_status ON books(status);
CREATE INDEX IF NOT EXISTS idx_books_created_at ON books(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_feedback_status ON feedback(status);
CREATE INDEX IF NOT EXISTS idx_feedback_created_at ON feedback(created_at DESC);

-- Create storage bucket for book files
INSERT INTO storage.buckets (id, name, public) 
VALUES ('book-files', 'book-files', true)
ON CONFLICT (id) DO NOTHING;

-- Set up storage policies
CREATE POLICY "Public Access" ON storage.objects
FOR SELECT USING (bucket_id = 'book-files');

CREATE POLICY "Authenticated users can upload" ON storage.objects
FOR INSERT WITH CHECK (
    bucket_id = 'book-files' 
    -- Allow public (anonymous) uploads into the 'book-files' bucket.
    -- Note: this allows uploads from the client without an authenticated user.
    -- Monitor and moderate uploaded files regularly to avoid abuse.
);

-- Enable Row Level Security
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

-- Allow uploader_email to be nullable so anonymous uploads can be recorded
ALTER TABLE public.books
    ALTER COLUMN uploader_email DROP NOT NULL;

-- Create policies for books table
CREATE POLICY "Anyone can view approved books" ON books
FOR SELECT USING (status = 'approved');

CREATE POLICY "Authenticated users can insert books" ON books
FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Allow public (anonymous) inserts into books. Use with caution.
DROP POLICY IF EXISTS "Allow public inserts" ON public.books;
CREATE POLICY "Allow public inserts" ON public.books
    FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Users can update their own books" ON books
FOR UPDATE USING (auth.jwt() ->> 'email' = uploader_email);

-- Create policies for feedback table
DROP POLICY IF EXISTS "Anyone can insert feedback" ON feedback;
CREATE POLICY "Anyone can insert feedback" ON feedback
FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can view feedback" ON feedback;
CREATE POLICY "Anyone can view feedback" ON feedback
FOR SELECT USING (true);

-- Insert sample data
INSERT INTO books (title, author, category, year, pages, description, filename, uploader_email, status, views, downloads) VALUES
('Weep Not, Child', 'Ngũgĩ wa Thiong''o', 'Fiction', 1964, 136, 'Powerful first novel about education during Mau Mau uprising.', 'weep-not-child.pdf', 'admin@kenyabookhub.org', 'approved', 1247, 543),
('Petals of Blood', 'Ngũgĩ wa Thiong''o', 'Fiction', 1977, 384, 'Novel about four characters during Kenyan independence struggle.', 'petals-of-blood.pdf', 'admin@kenyabookhub.org', 'approved', 987, 421),
('Unbowed: A Memoir', 'Wangari Maathai', 'Biography', 2006, 352, 'Autobiography of the first African woman Nobel Peace Prize winner.', 'unbowed.pdf', 'admin@kenyabookhub.org', 'approved', 1543, 678)
ON CONFLICT DO NOTHING;

-- ============================
-- Profiles table + RLS policy
-- ============================
-- Create profiles table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.profiles (
        id uuid PRIMARY KEY,
        full_name text,
        email text
);

-- Add created_at timestamp if missing
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

-- Enable Row Level Security for profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Ensure policies exist and are safe (drop first to avoid syntax issues)
DROP POLICY IF EXISTS "Allow authenticated users to insert their profile" ON public.profiles;
CREATE POLICY "Allow authenticated users to insert their profile"
    ON public.profiles
    FOR INSERT
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Allow authenticated users to update their profile" ON public.profiles;
CREATE POLICY "Allow authenticated users to update their profile"
    ON public.profiles
    FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Allow users to select their own profile" ON public.profiles;
CREATE POLICY "Allow users to select their own profile"
    ON public.profiles
    FOR SELECT
    USING (auth.uid() = id);

-- Optional: allow the service role to bypass RLS (handled by Supabase automatically when using service key)