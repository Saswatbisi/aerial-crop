import os
from bson import ObjectId
from flask import Blueprint, jsonify, current_app
from models import serialize_doc, serialize_docs, COLLECTIONS

analysis_bp = Blueprint('analysis', __name__)


@analysis_bp.route('/api/analyses')
def list_analyses():
    """Get all analyses sorted by date, newest first."""
    try:
        data = list(
            current_app.db[COLLECTIONS['analyses']]
            .find({})
            .sort('analysisDate', -1)
            .limit(50)
        )
        return jsonify(serialize_docs(data))
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@analysis_bp.route('/api/analyses/<analysis_id>')
def get_analysis(analysis_id):
    """Get a single analysis by ID."""
    try:
        doc = current_app.db[COLLECTIONS['analyses']].find_one({'_id': ObjectId(analysis_id)})
        if not doc:
            return jsonify({'error': 'Analysis not found.'}), 404
        return jsonify(serialize_doc(doc))
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@analysis_bp.route('/api/analyses/<analysis_id>', methods=['DELETE'])
def delete_analysis(analysis_id):
    """Delete an analysis and its associated image."""
    try:
        doc = current_app.db[COLLECTIONS['analyses']].find_one({'_id': ObjectId(analysis_id)})
        if not doc:
            return jsonify({'error': 'Analysis not found.'}), 404

        # Delete image file if it exists
        if doc.get('imageUrl'):
            filename = doc['imageUrl'].replace('/uploads/', '')
            filepath = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
            if os.path.exists(filepath):
                os.remove(filepath)

        # Delete document
        current_app.db[COLLECTIONS['analyses']].delete_one({'_id': ObjectId(analysis_id)})

        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'error': str(e)}), 500
