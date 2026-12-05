-- Reversa de plan-portada.sql. Solo si hay que deshacerla.
-- Ojo: borra las portadas subidas y las direcciones guardadas.
DROP POLICY IF EXISTS "Portadas: sube la administradora" ON storage.objects;
DROP POLICY IF EXISTS "Portadas: cambia la administradora" ON storage.objects;
DROP POLICY IF EXISTS "Portadas: borra la administradora" ON storage.objects;
-- Supabase no deja borrar archivos de Storage con SQL: primero se vacía
-- el bucket portadas desde el panel (Storage > portadas > Empty bucket).
-- Después:
DELETE FROM storage.buckets WHERE id = 'portadas';

DROP TABLE IF EXISTS public.planes_direccion;

ALTER TABLE public.planes
  DROP COLUMN IF EXISTS portada_url,
  DROP COLUMN IF EXISTS precio_cop,
  DROP COLUMN IF EXISTS zona,
  DROP COLUMN IF EXISTS nivel_ruido,
  DROP COLUMN IF EXISTS duracion_min,
  DROP COLUMN IF EXISTS quien_recibe,
  DROP COLUMN IF EXISTS sin_hablar,
  DROP COLUMN IF EXISTS incluye;
