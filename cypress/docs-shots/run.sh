#!/bin/bash
# Regenere les captures de la documentation.
# Prerequis : `npm run dev` doit tourner sur http://localhost:5173.
# La CI n'execute jamais ces specs : cypress.config.ts ne les inclut pas dans specPattern.
set -e
cd "$(dirname "$0")/../.."
npx cypress run --e2e --browser electron --headless \
  --config "specPattern=cypress/docs-shots/*.cy.ts,screenshotsFolder=docs/images,video=false,retries=0,trashAssetsBeforeRuns=false" \
  --reporter spec
