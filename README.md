# Shadrack Ndekere Enterprise — Website

A static website. No build step, no monthly hosting cost.

## Files in this folder

- index.html — Homepage
- services.html — All services
- properties.html — Properties listing grid
- listing.html — Single property detail page
- media.html — Videos and photos
- contact.html — Contact form
- css/styles.css — All styling
- js/main.js — All JavaScript
- data/services.json — Services content
- data/properties.json — Property listings content
- data/media.json — Media content
- admin/index.html — Admin panel loader
- admin/config.yml — Admin panel settings
- _redirects — URL routing rules

## How to deploy

1. Push this folder to a GitHub repository
2. Go to app.netlify.com and import the repo
3. Leave build settings empty, click Deploy
4. Add your custom domain shadrackndekere.com
5. Enable Identity + Git Gateway in Netlify for the /admin panel

## How to edit content

Log in at /admin to add properties, media, or service text.
Each save commits to GitHub and Netlify redeploys in about 30 seconds.

## Brand rules

- Gold buttons carry navy text, never white
- Logo is always SVG
- Always spell ENTERPRISE, never ENTEPRISE
- Colours: Navy 0A1F3C, Gold C9A227, Ivory F7F4EE