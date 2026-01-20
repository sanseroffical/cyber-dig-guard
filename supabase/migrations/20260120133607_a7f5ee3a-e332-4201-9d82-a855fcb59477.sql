-- Add RLS policies for moderators to view data (read-only access)

-- Moderators can view all profiles
CREATE POLICY "Moderators can view all profiles"
ON public.profiles
FOR SELECT
USING (has_role(auth.uid(), 'moderator'));

-- Moderators can view all audit logs
CREATE POLICY "Moderators can view all audit logs"
ON public.security_audit_log
FOR SELECT
USING (has_role(auth.uid(), 'moderator'));

-- Moderators can view all login history
CREATE POLICY "Moderators can view all login history"
ON public.login_history
FOR SELECT
USING (has_role(auth.uid(), 'moderator'));

-- Moderators can view all scan history
CREATE POLICY "Moderators can view all scan history"
ON public.scan_history
FOR SELECT
USING (has_role(auth.uid(), 'moderator'));

-- Moderators can view all user roles (read-only)
CREATE POLICY "Moderators can view all roles"
ON public.user_roles
FOR SELECT
USING (has_role(auth.uid(), 'moderator'));