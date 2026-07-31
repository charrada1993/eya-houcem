import os
import io
from flask import Flask, render_template, jsonify, send_file, request
from dotenv import load_dotenv
import qrcode

load_dotenv()

app = Flask(__name__)
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'eya-houcem-wedding-secret-2026')

# ─── Routes ───────────────────────────────────────────────────────────────────

@app.route('/')
def index():
    return render_template('index.html')


@app.route('/gallery')
def gallery():
    return render_template('gallery.html')


@app.route('/api/config')
def get_firebase_config():
    """Expose public Firebase config to frontend JS."""
    return jsonify({
        "apiKey":            os.environ.get("FIREBASE_API_KEY", ""),
        "authDomain":        os.environ.get("FIREBASE_AUTH_DOMAIN", ""),
        "databaseURL":       os.environ.get("FIREBASE_DATABASE_URL", ""),
        "projectId":         os.environ.get("FIREBASE_PROJECT_ID", ""),
        "storageBucket":     os.environ.get("FIREBASE_STORAGE_BUCKET", ""),
        "messagingSenderId": os.environ.get("FIREBASE_MESSAGING_SENDER_ID", ""),
        "appId":             os.environ.get("FIREBASE_APP_ID", "")
    })


@app.route('/generate-qr')
def generate_qr():
    """Generate a printable QR code pointing to the app URL."""
    target_url = (
        request.args.get('url')
        or os.environ.get('APP_URL')
        or request.host_url.rstrip('/')
    )
    qr = qrcode.QRCode(version=1, error_correction=qrcode.constants.ERROR_CORRECT_H, box_size=10, border=4)
    qr.add_data(target_url)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#5D4037", back_color="#FFFDF9")
    buf = io.BytesIO()
    img.save(buf, format='PNG')
    buf.seek(0)
    return send_file(buf, mimetype='image/png', download_name='wedding_qr_code.png')


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
