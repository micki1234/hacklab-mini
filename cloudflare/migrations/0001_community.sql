-- Private community records. Never bind this database to a vulnerable lab query.
CREATE TABLE IF NOT EXISTS community_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  revision INTEGER NOT NULL DEFAULT 0,
  data TEXT NOT NULL CHECK (json_valid(data))
);
INSERT OR IGNORE INTO community_state (id, revision, data)
VALUES (1, 0, '{"players":{}}');
