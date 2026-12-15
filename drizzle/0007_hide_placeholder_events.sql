-- Hide the original seed entries while keeping the organizer registration history.
UPDATE events
SET visible = 0, registration_open = 0, updated_at = unixepoch()
WHERE date IS NULL AND time IS NULL AND venue IS NULL
  AND (slug, title, theme, short, detail) IN (
    ('technical-workshops', 'Technical Workshops', 'Build', 'Hands-on sessions for building, testing, and learning together.', 'Practical sessions across electronics, embedded systems, and communication tools.'),
    ('industry-research-talks', 'Industry & Research Talks', 'Connect', 'Perspectives from people working at the edge of the field.', 'Conversations with researchers and industry voices about ideas shaping the next generation of technology.'),
    ('ece-society-events', 'ECE Society Events', 'Explore', 'Meet the community and take part in what comes next.', 'Society gatherings, technical challenges, and opportunities to explore ideas with peers.')
  );
