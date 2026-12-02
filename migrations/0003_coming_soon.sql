-- Cars on their way to the showroom: listed with a "Coming soon" badge.
-- A car is either for sale, coming soon (coming = 1) or sold (sold = 1), never both.

ALTER TABLE cars ADD COLUMN coming INTEGER NOT NULL DEFAULT 0;
