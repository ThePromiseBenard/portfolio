#!/bin/sh
# Run what the Portfolio quality workflow runs, with the same local test articles.
set -e
export NEXT_TELEMETRY_DISABLED=1 PLAYWRIGHT_HTML_OPEN=never
export NEXT_PUBLIC_SANITY_PROJECT_ID=fixtures NEXT_PUBLIC_SANITY_DATASET=testing
pnpm check
pnpm build
pnpm test:e2e
