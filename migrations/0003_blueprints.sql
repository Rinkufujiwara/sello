-- Where each answer goes on each official form (one row per form in the forms register).
-- body: the blueprint JSON made by tools/blueprint.py; needs: the answer ids it uses (JSON array);
-- pdf_sha256: the edition of the official PDF it was checked against. Public layouts only, never anyone's answers.
CREATE TABLE IF NOT EXISTS blueprints (
  form_id TEXT PRIMARY KEY REFERENCES forms(id),
  kind TEXT NOT NULL CHECK (kind IN ('acroform', 'overlay')),
  pdf_sha256 TEXT NOT NULL,
  needs TEXT NOT NULL,
  body TEXT NOT NULL,
  built_at TEXT NOT NULL
);
