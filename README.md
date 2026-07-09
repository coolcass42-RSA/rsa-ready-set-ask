# RSA – Ready. Set. Ask. (Hybrid v1)

A calm but polished RSA link for Chromebook/phone testing.

## What this is
A single-page flow:
1) Feeling check-in
2) AI reflection (bounded)
3) Next-step choice
4) Close

## Safety
- No login
- No names
- No storage
- Refuses academic answers
- Escalates to human help for crisis language

## Run locally
1) Install Node.js 18+
2) In this folder:
   - npm install
   - cp .env.example .env.local  (paste your OPENAI_API_KEY)
   - npm run dev
3) Open http://localhost:3000

## Deploy (Vercel)
1) Push this folder to a GitHub repo
2) Import to Vercel
3) Add env vars in Vercel:
   - OPENAI_API_KEY
   - OPENAI_MODEL (optional)
