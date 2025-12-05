-- Create vehicles table
CREATE TABLE public.vehicles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  brand TEXT NOT NULL,
  model TEXT NOT NULL,
  year INTEGER NOT NULL,
  mileage INTEGER NOT NULL,
  transmission TEXT NOT NULL CHECK (transmission IN ('manual', 'automatic', 'automated-manual')),
  fuel TEXT NOT NULL CHECK (fuel IN ('gasoline', 'diesel', 'flex', 'electric', 'hybrid')),
  price DECIMAL(10, 2) NOT NULL,
  description TEXT,
  image_urls TEXT[] DEFAULT '{}',
  is_featured BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can view vehicles
CREATE POLICY "Anyone can view vehicles" 
ON public.vehicles 
FOR SELECT 
USING (true);

-- Policy: Only authenticated users can insert vehicles
CREATE POLICY "Authenticated users can insert vehicles" 
ON public.vehicles 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL);

-- Policy: Only authenticated users can update vehicles
CREATE POLICY "Authenticated users can update vehicles" 
ON public.vehicles 
FOR UPDATE 
USING (auth.uid() IS NOT NULL);

-- Policy: Only authenticated users can delete vehicles
CREATE POLICY "Authenticated users can delete vehicles" 
ON public.vehicles 
FOR DELETE 
USING (auth.uid() IS NOT NULL);

-- Create contact_leads table
CREATE TABLE public.contact_leads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vehicle_id UUID REFERENCES public.vehicles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  message TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.contact_leads ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can insert contact leads
CREATE POLICY "Anyone can insert contact leads" 
ON public.contact_leads 
FOR INSERT 
WITH CHECK (true);

-- Policy: Only authenticated users can view contact leads
CREATE POLICY "Authenticated users can view contact leads" 
ON public.contact_leads 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_vehicles_updated_at
BEFORE UPDATE ON public.vehicles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create storage bucket for vehicle images
INSERT INTO storage.buckets (id, name, public)
VALUES ('vehicles', 'vehicles', true)
ON CONFLICT (id) DO NOTHING;

-- Create policies for vehicle images
CREATE POLICY "Vehicle images are publicly accessible" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'vehicles');

CREATE POLICY "Authenticated users can upload vehicle images" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'vehicles' AND auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update vehicle images" 
ON storage.objects 
FOR UPDATE 
USING (bucket_id = 'vehicles' AND auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete vehicle images" 
ON storage.objects 
FOR DELETE 
USING (bucket_id = 'vehicles' AND auth.uid() IS NOT NULL);