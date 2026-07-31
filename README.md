# 💍 Eya & Houcem — Wedding Memories Web App

A crowdsourced live wedding photo album web application built with **Python + Flask**, **HTML5/CSS3/JavaScript**, and **Firebase (Realtime Database + Storage)**. Guests scan a QR code at the reception, take photos or choose existing gallery images, leave a message, and watch photos appear live in real time on screen!

---

## 🌟 Key Features

- **Mobile-First Upload Page (`/`):**
  - Instant camera capture (`input capture="environment"`) or photo gallery picker.
  - Automatic client-side image compression (HTML5 Canvas) to ensure fast uploads on event Wi-Fi.
  - Name input & warm wish/comment area with real-time validation.
  - Upload progress spinner and romantic success animation ("Thank You 💕").
  - Auto-resets so guests can submit multiple photos.

- **Realtime Live Gallery (`/gallery`):**
  - Masonry grid layout displaying photos, guest names, wishes, and dynamic time relative timestamps ("2m ago").
  - Live sync powered by Firebase Realtime Database (`on('value')` listeners) without refreshing the page.
  - Interactive Lightbox modal to view photos full screen.

- **Printable QR Code Generator:**
  - Script (`generate_qr.py`) and dynamic backend endpoint (`/generate-qr`) to generate high-resolution QR codes for table cards.

---

## 🚀 Quick Setup & Local Testing

### 1. Clone & Install Dependencies

```bash
# Install Python dependencies
pip install -r requirements.txt
```

### 2. Configure Firebase

1. Go to the [Firebase Console](https://console.firebase.google.com/) and create a new project named **Eya & Houcem Wedding**.
2. **Enable Realtime Database:**
   - Go to **Build > Realtime Database** -> **Create Database**.
   - Start in **Test Mode** or paste the following rules under the **Rules** tab:
     ```json
     {
       "rules": {
         "memories": {
           ".read": true,
           ".write": true,
           "$memory_id": {
             ".validate": "newData.hasChildren(['name', 'comment', 'photoUrl', 'timestamp'])"
           }
         }
       }
     }
     ```
3. **Enable Firebase Storage:**
   - Go to **Build > Storage** -> **Get Started**.
   - Set security rules in the **Rules** tab to allow guest uploads:
     ```
     rules_version = '2';
     service firebase.storage {
       match /b/{bucket}/o {
         match /memories/{allPaths=**} {
           allow read, write: if true;
         }
       }
     }
     ```
4. **Get Web Credentials:**
   - Go to **Project Settings > General > Your apps**.
   - Click the `</>` (Web) icon to register an app.
   - Copy the `firebaseConfig` object values.

### 3. Set Local Environment Variables

Copy `.env.example` to `.env` and fill in your Firebase credentials:

```bash
cp .env.example .env
```

Edit `.env`:
```env
FIREBASE_API_KEY=AIzaSy...
FIREBASE_AUTH_DOMAIN=eya-houcem-wedding.firebaseapp.com
FIREBASE_DATABASE_URL=https://eya-houcem-wedding-default-rtdb.firebaseio.com
FIREBASE_PROJECT_ID=eya-houcem-wedding
FIREBASE_STORAGE_BUCKET=eya-houcem-wedding.appspot.com
FIREBASE_MESSAGING_SENDER_ID=1234567890
FIREBASE_APP_ID=1:1234567890:web:...
```

### 4. Run Flask Server Locally

```bash
python app.py
```

Open `http://localhost:5000` in your browser or phone on the same network!

---

## 🖨️ Generate Printable QR Code

Run the helper script to create `wedding_qr_code.png`:

```bash
python generate_qr.py
```

Or access `http://localhost:5000/generate-qr` directly in your browser.

---

## 🌐 Free Deployment on Render

1. Push this project to GitHub.
2. Sign in to [Render.com](https://render.com/) and click **New > Web Service**.
3. Connect your GitHub repository.
4. Render will automatically detect `render.yaml` or you can configure manually:
   - **Environment:** Python
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `gunicorn app:app`
5. Add your `FIREBASE_*` credentials under **Environment Variables** in Render's dashboard.
6. Click **Deploy Web Service**! Once live, update your `APP_URL` in `.env` and re-generate your printable QR code!
