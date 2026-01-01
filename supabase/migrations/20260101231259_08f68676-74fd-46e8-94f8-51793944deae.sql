-- Create scan history table to store all security scan results
CREATE TABLE public.scan_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  scan_type TEXT NOT NULL,
  scan_target TEXT NOT NULL,
  status TEXT NOT NULL,
  result JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.scan_history ENABLE ROW LEVEL SECURITY;

-- Create policy for public read/write access (no auth required for now)
-- This allows the app to work without authentication
CREATE POLICY "Anyone can view scan history" 
ON public.scan_history 
FOR SELECT 
USING (true);

CREATE POLICY "Anyone can create scan history" 
ON public.scan_history 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Anyone can delete their own scans" 
ON public.scan_history 
FOR DELETE 
USING (true);

-- Create scheduled scans configuration table
CREATE TABLE public.scheduled_scans (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  scan_type TEXT NOT NULL,
  target TEXT NOT NULL,
  schedule TEXT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT true,
  last_run TIMESTAMP WITH TIME ZONE,
  next_run TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.scheduled_scans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can manage scheduled scans" 
ON public.scheduled_scans 
FOR ALL
USING (true)
WITH CHECK (true);

-- Create index for faster queries
CREATE INDEX idx_scan_history_type ON public.scan_history(scan_type);
CREATE INDEX idx_scan_history_created ON public.scan_history(created_at DESC);