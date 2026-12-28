-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Insert profile with metadata
  INSERT INTO public.profiles (id, display_name, created_at)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data ->> 'display_name', 'User'),
    EXTRACT(EPOCH FROM now())::bigint * 1000
  )
  ON CONFLICT (id) DO NOTHING;

  -- Insert default settings
  INSERT INTO public.settings (
    user_id,
    strict_mode_default,
    quiz_length_default,
    timer_default,
    difficulty_default,
    trigger_threshold,
    debug_mode
  )
  VALUES (
    new.id,
    true,
    5,
    30,
    'medium',
    10,
    false
  )
  ON CONFLICT (user_id) DO NOTHING;

  RETURN new;
END;
$$;

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
