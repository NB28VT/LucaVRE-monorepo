# Planning Roadmap

Running list of features to design or build later. Entries are short: the problem, why it is deferred, and a link to a `docs/features/` specification when one exists.

When an item ships, remove it from this list.

## Diagnostic response cache

- **Problem**: `DiagnosticService` would otherwise call Anthropic again for the same working-session car, track, and handling-deficit set. Session history of distinct submissions should remain; duplicates should reuse the existing `DiagnosticLog`.
- **Deferred**: Not part of the logging layer. Logging persists every SDK submission; reuse is a later cost and product concern.
- **Spec**: [docs/features/diagnostic_response_cache.md](features/diagnostic_response_cache.md)

## Diagnose loading spinner and recommendation icons

- **Problem**: While Diagnose is in flight, the button only changes its label to `Diagnosing…`. Results rows are plain text. The session should show a waving green flag during the request, and each garage target should show an icon for its setup category.
- **Deferred**: The diagnostic round trip already ships with the label change and text rows. The spinner and icons were left out of that pass.
- **Spec**: [docs/features/setup_recommendations.md](features/setup_recommendations.md)
