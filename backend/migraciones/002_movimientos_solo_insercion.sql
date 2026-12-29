-- El registro de quién hizo qué no se corrige ni se borra, ni siquiera desde la aplicación.
-- TRUNCATE no se bloquea: lo usan las pruebas y la carga para vaciar prestamos_pruebas.
CREATE FUNCTION movimientos_solo_insercion() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'movimientos solo admite inserciones' USING ERRCODE = 'restrict_violation';
END
$$;
CREATE TRIGGER movimientos_solo_insercion BEFORE UPDATE OR DELETE ON movimientos
  FOR EACH STATEMENT EXECUTE FUNCTION movimientos_solo_insercion();
