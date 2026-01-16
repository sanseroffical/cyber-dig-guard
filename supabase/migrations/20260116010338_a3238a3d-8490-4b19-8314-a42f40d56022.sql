-- Insert admin role for specified user
INSERT INTO public.user_roles (user_id, role) 
VALUES ('20f1b8bf-5555-4af0-a219-51b0e247393e', 'admin') 
ON CONFLICT (user_id, role) DO NOTHING;