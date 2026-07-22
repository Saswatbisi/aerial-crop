import os
from flask import Blueprint, jsonify, current_app
from models.store import list_analyses as get_all_analyses, get_analysis_by_id, delete_analysis_by_id

analysis_bp = Blueprint('analysis', __name__)


@analysis_bp.route('/api/analyses')
def list_analyses():
    """Get all analyses sorted by date, newest first."""
    try:
        data = get_all_analyses(50)
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@analysis_bp.route('/api/analyses/<analysis_id>')
def get_analysis(analysis_id):
    """Get a single analysis by ID."""
    try:
        doc = get_analysis_by_id(analysis_id)
        if not doc:
            return jsonify({'error': 'Analysis not found.'}), 404
        return jsonify(doc)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@analysis_bp.route('/api/analyses/<analysis_id>', methods=['DELETE'])
def delete_analysis(analysis_id):
    """Delete an analysis and its associated image."""
    try:
        deleted_doc = delete_analysis_by_id(analysis_id)
        if not deleted_doc:
            return jsonify({'error': 'Analysis not found.'}), 404

        # Delete image file if it exists
        if deleted_doc.get('imageUrl'):
            filename = deleted_doc['imageUrl'].replace('/uploads/', '')
            filepath = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
            if os.path.exists(filepath):
                try:
                    os.remove(filepath)
                except Exception:
                    pass

        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

