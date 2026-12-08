-- ═══════════════════════════════════════════
--  RONDA — Portada de los planes (dic 2026)
--  Rama plan-portada.
--  Estado: PENDIENTE. NO está aplicado en producción. Lo aplica Diana
--  cuando lo apruebe, como migración nueva (plan_portada). La reversa está
--  en plan-portada-reversa.sql.
--
--  Qué hace:
--   1. Agrega a planes solo las columnas que faltaban (revisado en
--      producción el 5-dic-2026: cupos y acceso ya existen).
--   2. Crea planes_direccion: la dirección exacta, que solo ve quien ya
--      apartó su cupo. No va en planes porque planes es de lectura pública
--      cuando el plan está publicado.
--   3. Crea el bucket portadas: lectura pública, escritura solo de la
--      administradora (el mismo correo de ADMIN_EMAILS en src/utils/plan.js).
--  Todo es aditivo: la app de producción sigue igual con o sin esto.
-- ═══════════════════════════════════════════

-- 1. Columnas nuevas de planes
ALTER TABLE public.planes
  ADD COLUMN IF NOT EXISTS portada_url  TEXT,
  ADD COLUMN IF NOT EXISTS precio_cop   INTEGER CHECK (precio_cop IS NULL OR precio_cop >= 0),
  ADD COLUMN IF NOT EXISTS zona         TEXT,
  ADD COLUMN IF NOT EXISTS nivel_ruido  TEXT CHECK (nivel_ruido IS NULL OR nivel_ruido IN ('bajo', 'medio', 'alto')),
  ADD COLUMN IF NOT EXISTS duracion_min INTEGER CHECK (duracion_min IS NULL OR duracion_min > 0),
  ADD COLUMN IF NOT EXISTS quien_recibe TEXT,
  ADD COLUMN IF NOT EXISTS sin_hablar   BOOLEAN,
  ADD COLUMN IF NOT EXISTS incluye      TEXT;

COMMENT ON COLUMN public.planes.portada_url  IS 'URL pública de la portada (bucket portadas). Vacía: la app genera una portada propia.';
COMMENT ON COLUMN public.planes.precio_cop   IS 'Precio final en pesos colombianos, con todo incluido. Vacío o 0: la app no muestra etiqueta de precio.';
COMMENT ON COLUMN public.planes.zona         IS 'Zona visible para todas. La dirección exacta va en planes_direccion.';
COMMENT ON COLUMN public.planes.sin_hablar   IS 'true: se puede ir y solo escuchar.';

-- 2. Dirección exacta: solo para quien tiene su cupo
CREATE TABLE IF NOT EXISTS public.planes_direccion (
  plan_id UUID PRIMARY KEY REFERENCES public.planes(id) ON DELETE CASCADE,
  direccion TEXT NOT NULL,
  indicaciones TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.planes_direccion ENABLE ROW LEVEL SECURITY;

-- La ve solo quien tiene una reserva en ese plan. La escribe la
-- administradora desde el panel de Supabase (sin política de escritura).
CREATE POLICY "Direccion solo con cupo" ON public.planes_direccion
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.reservas r
    WHERE r.plan_id = planes_direccion.plan_id
      AND r.user_id = (select auth.uid())
  ));

-- 3. Bucket de portadas
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('portadas', 'portadas', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

-- Lectura: el bucket es público (las URL públicas no pasan por RLS).
-- Escritura: solo la administradora.
CREATE POLICY "Portadas: sube la administradora" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'portadas' AND lower((select auth.jwt()) ->> 'email') = 'dianasilva.londono@gmail.com');

CREATE POLICY "Portadas: cambia la administradora" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'portadas' AND lower((select auth.jwt()) ->> 'email') = 'dianasilva.londono@gmail.com')
  WITH CHECK (bucket_id = 'portadas' AND lower((select auth.jwt()) ->> 'email') = 'dianasilva.londono@gmail.com');

CREATE POLICY "Portadas: borra la administradora" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'portadas' AND lower((select auth.jwt()) ->> 'email') = 'dianasilva.londono@gmail.com');
