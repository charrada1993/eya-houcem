import os
import qrcode
from dotenv import load_dotenv

load_dotenv()

def generate_wedding_qr():
    target_url = os.environ.get('APP_URL', 'https://eya-houcem-wedding.onrender.com')
    print(f"Generating QR code for: {target_url}")
    
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=10,
        border=4,
    )
    qr.add_data(target_url)
    qr.make(fit=True)

    img = qr.make_image(fill_color="#5D4037", back_color="#FFFDF9")
    output_filename = "wedding_qr_code.png"
    img.save(output_filename)
    print(f"[OK] Success! QR code saved as '{output_filename}'")

if __name__ == "__main__":
    generate_wedding_qr()
