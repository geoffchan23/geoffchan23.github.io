#!/bin/bash
# Full check for Katara's Quiz Prep (matter) and the kitchen game's layout. Run before any change ships.
#  1. grading.mjs   - definitions match her sheet word for word, flowchart, quiz/drill marking, hearts
#  3. e2e*.cjs      - real taps and typing in WebKit (Safari's engine): scores on screen, drills, hearts
#  4. ../../katara-kitchen/_dev/ui-audit/run.sh - layout on 5 devices
set -e; cd "$(dirname "$0")"
node grading.mjs
node e2e.cjs right 2 && node e2e.cjs wrong 1 && node e2e.cjs mixed 1
node e2e-drill.cjs
../../katara-kitchen/_dev/ui-audit/run.sh
echo "ALL CHECKS PASSED"
