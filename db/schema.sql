CREATE TABLE IF NOT EXISTS rescates (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  titulo VARCHAR(120) NOT NULL CHECK (length(trim(titulo)) > 0),
  descripcion VARCHAR(2000) NOT NULL CHECK (length(trim(descripcion)) > 0),
  categoria VARCHAR(12) NOT NULL CHECK (categoria IN ('Perro','Gato','Silvestre')),
  urgencia VARCHAR(5) NOT NULL CHECK (urgencia IN ('Alta','Media','Baja')),
  estado VARCHAR(20) NOT NULL CHECK (estado IN ('Rescatado','En Tratamiento','En Adopción','Adoptado')),
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS rescates_estado_idx ON rescates(estado);
CREATE TABLE IF NOT EXISTS usuarios (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  usuario VARCHAR(80) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sesiones (
  token_hash CHAR(64) PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  expira_en TIMESTAMPTZ NOT NULL
);
