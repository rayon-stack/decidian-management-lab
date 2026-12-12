# LSCM&SOM Lab

Free simulation lab for Supply Chain Management (26MBADSE236) and Digital Transformation in Systems and Operations Management (25MBADSE456), Decision Sciences, CMS Business School, JAIN (Deemed-to-be University), Bengaluru.

Live site: https://rayon-stack.github.io/lscm-som-lab/

Each simulation has six tabs: Concept Clarity, Mission 1, Mission 2, Mission 3, Challenge and Reflect. Challenge scores are sent to the faculty Google Sheet.

## Faculty data

- Student progress and scores go to a Google Sheet through a Google Apps Script web app. The script is kept in `apps-script/Code.gs`.
- The faculty dashboard is at `/faculty/`. It asks for a PIN that is checked inside the Apps Script, so the PIN is never stored in this public code. Set your own PIN in the script editor, not in this file.
