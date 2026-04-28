import os
import base64
from datetime import datetime
from flask import Blueprint, request, jsonify, current_app
from werkzeug.utils import secure_filename
from services.classifier import simulate_classification
from services.image_processor import process_upload, save_base64_image
from models import serialize_doc, COLLECTIONS

upload_bp = Blueprint('upload', __name__)


def allowed_file(filename):
    return '.' in filename and \
        filename.rsplit('.', 1)[1].lower() in current_app.config['ALLOWED_EXTENSIONS']


@upload_bp.route('/api/upload', methods=['POST'])
def upload_image():
    """Upload an image file without analysis."""
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image file provided.'}), 400

        file = request.files['image']
        if file.filename == '':
            return jsonify({'error': 'No file selected.'}), 400

        if not allowed_file(file.filename):
            return jsonify({'error': 'File type not allowed. Use JPEG, PNG, WebP, or TIFF.'}), 400

        filename, filepath = process_upload(file, current_app.config['UPLOAD_FOLDER'])
        image_url = f'/uploads/{filename}'

        return jsonify({
            'success': True,
            'imageUrl': image_url,
            'fileName': file.filename,
            'savedAs': filename
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@upload_bp.route('/api/analyze', methods=['POST'])
def analyze_image():
    """Upload and analyze an image with simulated CNN classifier."""
    try:
        image_url = None
        file_name = None

        # Option 1: File upload
        if 'image' in request.files:
            file = request.files['image']
            if file.filename and allowed_file(file.filename):
                filename, filepath = process_upload(file, current_app.config['UPLOAD_FOLDER'])
                image_url = f'/uploads/{filename}'
                file_name = file.filename

        # Option 2: Base64 image data (camera capture)
        if not image_url and request.is_json:
            data = request.get_json()
            if data.get('imageData'):
                filename = save_base64_image(data['imageData'], current_app.config['UPLOAD_FOLDER'])
                image_url = f'/uploads/{filename}'
                file_name = 'camera-capture.jpg'
            elif data.get('imageUrl'):
                image_url = data['imageUrl']
                file_name = data.get('fileName', 'uploaded-image.jpg')

        # Option 3: Form data with base64
        if not image_url and request.form.get('imageData'):
            filename = save_base64_image(request.form['imageData'], current_app.config['UPLOAD_FOLDER'])
            image_url = f'/uploads/{filename}'
            file_name = 'camera-capture.jpg'

        if not image_url:
            return jsonify({'error': 'No image provided. Send as file, imageData (base64), or imageUrl.'}), 400

        # Run simulated CNN classification
        result = simulate_classification(file_name)

        # Build analysis document
        analysis_doc = {
            'imageUrl': image_url,
            'fileName': file_name,
            'analysisDate': datetime.utcnow(),
            'classification': result['classification'],
            'confidence': result['confidence'],
            'ndviScore': result['ndviScore'],
            'stressLevel': result['stressLevel'],
            'detectedIssues': result['detectedIssues'],
            'recommendations': result['recommendations'],
            'sector': result['sector'],
            'heatmapData': result['heatmapData']
        }

        # Save to MongoDB
        inserted = current_app.db[COLLECTIONS['analyses']].insert_one(analysis_doc)
        analysis_doc['_id'] = str(inserted.inserted_id)
        analysis_doc['analysisDate'] = analysis_doc['analysisDate'].isoformat()

        return jsonify({
            'success': True,
            'analysis': analysis_doc
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500
