# Proposed Worker Integration

This branch is a browser-only starting point assembled from the current portfolio. It is a teaching and inspection sequence, not an invented chronology.

A later PR may add a generic, optional backend:
- An explicit local-versus-Worker mode.
- Public sample-document retrieval.
- Server-validated short-lived sessions.
- Request bounds and rate limits.
- A generic model prompt, with no private notes or personal tuning.
- Tests proving unauthorized calls stop before model invocation.
- Clear errors for missing configuration and expired sessions.

Keep the local mode runnable without credentials. Publish no deployment IDs, private PDFs, conversations, personal prep notes, live signing keys, or production prompt text. Do not rely on a hidden prompt as authorization.

Review each integration diff before publishing it. This source edition starts with a clean history; existing private histories remain untouched.
