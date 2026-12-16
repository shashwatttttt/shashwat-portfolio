# Fresh portfolio, Step 1: shell, themes, hero, pencil

Stack: Next.js (App Router), JavaScript, no Tailwind.
Look: light = paper (editorial serif), dark = chalkboard (handwritten). The moon button switches them.

## Set up
1. npx create-next-app@latest portfolio
   (TypeScript: No · Tailwind: No · src/ directory: No · App Router: Yes · import alias: No)
2. cd portfolio
3. Delete everything inside app/ (page.js, layout.js, globals.css, favicon is fine to keep)
4. Copy this zip's folders into the project: app/ components/ data/ public/
5. npm run dev  ->  http://localhost:3000

## What you should see
Sticky header with a theme toggle, a hero with your name and links, a tilted polaroid card, six placeholder sections,
and a pencil you can draw with on the page background (P toggles it).

## Edit your info
Open data/content.js. Fill the TODO fields: LinkedIn, email, resume, job dates. Nothing else needs touching.

## Roadmap
1 shell (this)  2 About + Contact + the HIRE ME hanging sign  3 Work: projects, experience, writeups
4 LeetCode API + log  5 GitHub live activity  6 Memories folder (many images + a song each)
7 Visitor counter + messages  8 Deploy to Vercel
