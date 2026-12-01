-- Cars for sale, and their photos (stored in R2, listed here in display order).

CREATE TABLE cars (
  slug              TEXT PRIMARY KEY,           -- used in the URL: /cars/<slug>
  make              TEXT NOT NULL,
  model             TEXT NOT NULL,
  trim              TEXT NOT NULL DEFAULT '',
  year              INTEGER NOT NULL,
  km                INTEGER,                    -- NULL = not stated ("km on request")
  hp                INTEGER NOT NULL,
  engine            TEXT NOT NULL,
  fuel              TEXT NOT NULL,              -- Diesel | Petrol | Hybrid | Electric
  transmission      TEXT NOT NULL,              -- Automatic | Manual
  drivetrain        TEXT NOT NULL,              -- AWD | FWD | RWD
  body              TEXT NOT NULL,              -- SUV | Sedan | Estate | ...
  color             TEXT NOT NULL,
  price             INTEGER,                    -- EUR; NULL = "price on request"
  sold              INTEGER NOT NULL DEFAULT 0, -- 1 = keep listed, greyed out with a stamp
  listed            TEXT NOT NULL,              -- YYYY-MM-DD, newest first in the list
  featured_rank     INTEGER,                    -- position in the top strip; NULL = not featured
  featured_photo    INTEGER NOT NULL DEFAULT 0, -- which photo the strip shows (photo position)
  featured_position TEXT,                       -- CSS object-position for that crop
  created_at        TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at        TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE photos (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  car_slug  TEXT NOT NULL REFERENCES cars(slug) ON DELETE CASCADE ON UPDATE CASCADE,
  key       TEXT NOT NULL UNIQUE,  -- R2 key of the 1080px original, e.g. cars/<slug>/00.webp
  position  INTEGER NOT NULL,      -- 0 = cover
  blur      TEXT                   -- tiny base64 preview shown while the photo loads
);

CREATE INDEX photos_by_car ON photos (car_slug, position);
