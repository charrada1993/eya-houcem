# Prompt: Wedding Memory Website for Eya & Houcem

Copy everything below into your AI coding assistant (Claude Code, Cursor, etc.) to generate the full project.

---

## Project Overview

Build a full-stack web application called **"Eya & Houcem — Wedding Memories"**. Guests scan a QR code at the wedding with their phone, land on the website, and can:
1. Take a new photo directly with their phone camera OR upload an existing photo from their gallery
2. Add their name and a short comment/wish for the couple
3. Submit it — the photo + name + comment get saved and instantly appear in a shared live gallery that all guests and the couple can see in real time

This is essentially a live, crowdsourced wedding photo album.

## Tech Stack (required)

- **Backend:** Python + Flask
- **Frontend:** HTML, CSS, JavaScript (vanilla, no heavy frameworks — keep it lightweight and fast on mobile)
- **Database & Storage:** Firebase Realtime Database (for metadata: name, comment, photo URL, timestamp) + Firebase Storage (for the actual photo files)
- **Deployment:** Render (Flask app deployed as a web service)
- **Access method:** QR code that links directly to the deployed Render URL

## Core Features

### 1. Landing / Upload Page (mobile-first)
- Elegant welcome screen with the couple's names "Eya & Houcem", wedding date, and a romantic design (soft colors — blush pink, gold, ivory, or sage green; elegant serif font for names, clean sans-serif for body text)
- Big friendly heading like "Share Your Memory With Us 💛"
- Two clear buttons/options:
  - **"Take a Photo"** → opens the phone camera directly using `<input type="file" accept="image/*" capture="environment">`
  - **"Choose from Gallery"** → opens the phone's photo gallery using `<input type="file" accept="image/*">`
- After selecting/taking a photo, show a live preview of the image before submitting
- Form fields below the preview:
  - Name (required text input)
  - Comment / wish for the couple (required textarea, placeholder like "Leave a wish for the newlyweds...")
- A "Send Memory 💌" submit button
- Show an upload progress indicator/spinner while the photo uploads
- Show a success confirmation animation/message after upload ("Thank you! Your memory has been added 💕")
- Form resets automatically after successful submission so the same phone can submit multiple photos

### 2. Live Gallery Page
- A separate route (e.g. `/gallery`) showing all submitted photos in a responsive masonry/grid layout
- Each photo card shows: the photo, the guest's name, and their comment, plus timestamp ("2 minutes ago")
- Gallery updates in real time using Firebase Realtime Database listeners (no page refresh needed — new photos should appear live as guests submit them, perfect for displaying on a screen/TV at the venue)
- Lightbox/modal view when tapping a photo to see it full-size with name and comment
- Newest photos appear first

### 3. QR Code
- Generate a QR code (using Python `qrcode` library) that points to the deployed Render URL's landing page
- Provide a simple script or route to generate/download this QR code as a printable image (for printing on wedding table cards)

## Design Requirements
- Mobile-first, fully responsive (most guests will use phones)
- Wedding aesthetic: soft romantic color palette, elegant typography, subtle animations (fade-ins, gentle transitions), tasteful use of icons/emojis (💛 💍 📸)
- Fast loading — compress/resize images client-side before upload if possible to keep Firebase storage usage low and uploads quick on venue wifi
- Include a small heart/floral decorative element or background pattern for visual charm, without being distracting

## Technical Requirements

### Flask Backend (`app.py`)
- Route `/` → landing/upload page
- Route `/gallery` → live gallery page
- Serve Firebase config to frontend via a safe method (environment variables, not hardcoded secrets)
- Route `/generate-qr` (optional) → generates and returns the QR code image for the deployed URL

### Firebase Structure
Realtime Database structure example:
```
memories/
  -NxK3j2.../
    name: "Sarah"
    comment: "Wishing you a lifetime of love!"
    photoUrl: "https://firebasestorage.googleapis.com/..."
    timestamp: 1735000000000
```
- Use Firebase Storage for photo files, store only the download URL in Realtime Database
- Set Firebase Realtime Database and Storage security rules to allow public write (guests aren't authenticated) but with basic validation (max file size, required fields) — explain the security tradeoff in comments since this is an open-access event site

### Environment & Deployment
- Use `python-dotenv` for local environment variables (Firebase config, secret keys)
- Include a `requirements.txt` (Flask, firebase-admin or pyrebase4, python-dotenv, qrcode, gunicorn)
- Include a `render.yaml` or clear instructions for deploying to Render as a web service (build command, start command using `gunicorn`)
- Include a `.gitignore` excluding `.env` and Firebase service account keys
- Provide a step-by-step `README.md` covering:
  1. Firebase project setup (Realtime Database + Storage)
  2. Local setup and testing
  3. Deploying to Render
  4. Generating and printing the QR code

## Deliverables
Please generate:
1. Full project folder structure
2. `app.py` (Flask backend)
3. `templates/index.html` and `templates/gallery.html`
4. `static/css/style.css` (romantic wedding-themed design)
5. `static/js/upload.js` (camera/gallery capture, preview, Firebase upload logic) and `static/js/gallery.js` (real-time Firebase listener + rendering)
6. `requirements.txt`
7. `render.yaml` (or deployment instructions)
8. `README.md` with full setup steps
9. A short QR code generation script

Build this step by step, starting with the project structure, then backend, then frontend, then Firebase integration, then deployment config — and explain any Firebase setup steps I need to do manually in the Firebase console.
