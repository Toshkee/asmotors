-- Failed admin logins, used to allow only a few tries per visitor (IP) per 5 minutes.
-- Rows older than 5 minutes are deleted on the next login attempt.

CREATE TABLE login_attempts (
  ip TEXT NOT NULL,
  at INTEGER NOT NULL -- milliseconds since 1970
);

CREATE INDEX login_attempts_by_ip ON login_attempts (ip, at);
