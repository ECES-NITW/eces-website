INSERT INTO recruitment_settings (cohort, accepting_applications, deadline)
VALUES (2026, 1, NULL)
ON CONFLICT(cohort) DO UPDATE SET
  accepting_applications = 1,
  deadline = CASE WHEN deadline > unixepoch() THEN deadline END;
