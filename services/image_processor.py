import os
import base64
import time
from werkzeug.utils import secure_filename

# Try to import Pillow, fall back to basic file handling
try:
    from PIL import Image
    HAS_PILLOW = True
except ImportError:
    HAS_PILLOW = False
    print("[WARNING] Pillow not available - images will be saved without resizing.")


def process_upload(file, upload_folder):
    """
    Process an uploaded image file:
    - Secure the filename
    - Resize if too large (when Pillow is available)
    - Save to upload folder

    Returns:
        tuple: (saved_filename, full_filepath)
    """
    original_name = secure_filename(file.filename)
    timestamp = int(time.time() * 1000)
    name, ext = os.path.splitext(original_name)
    if not ext:
        ext = '.jpg'
    filename = f"crop-{timestamp}{ext}"
    filepath = os.path.join(upload_folder, filename)

    file.save(filepath)

    if HAS_PILLOW:
        try:
            with Image.open(filepath) as img:
                if img.mode in ('RGBA', 'P'):
                    img = img.convert('RGB')
                max_size = (2048, 2048)
                if img.size[0] > max_size[0] or img.size[1] > max_size[1]:
                    img.thumbnail(max_size, Image.LANCZOS)
                    img.save(filepath, quality=90)
        except Exception as e:
            print(f"Warning: Could not process image: {e}")

    return filename, filepath


def save_base64_image(base64_data, upload_folder):
    """
    Save a base64-encoded image to disk.
    """
    if ',' in base64_data:
        base64_data = base64_data.split(',', 1)[1]

    image_bytes = base64.b64decode(base64_data)

    timestamp = int(time.time() * 1000)
    filename = f"capture-{timestamp}.jpg"
    filepath = os.path.join(upload_folder, filename)

    with open(filepath, 'wb') as f:
        f.write(image_bytes)

    if HAS_PILLOW:
        try:
            with Image.open(filepath) as img:
                if img.mode in ('RGBA', 'P'):
                    img = img.convert('RGB')
                max_size = (2048, 2048)
                if img.size[0] > max_size[0] or img.size[1] > max_size[1]:
                    img.thumbnail(max_size, Image.LANCZOS)
                img.save(filepath, 'JPEG', quality=90)
        except Exception as e:
            print(f"Warning: Could not process captured image: {e}")

    return filename
