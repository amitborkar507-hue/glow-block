CREATE TABLE IF NOT EXISTS scores (
  board TEXT NOT NULL,
  id    TEXT NOT NULL,
  name  TEXT NOT NULL,
  score INTEGER NOT NULL,
  PRIMARY KEY (board, id)
);
CREATE INDEX IF NOT EXISTS top_scores ON scores (board, score DESC);
