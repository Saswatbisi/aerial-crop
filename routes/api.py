from flask import Blueprint, jsonify, current_app
from models import serialize_docs, COLLECTIONS

api_bp = Blueprint('api', __name__)


@api_bp.route('/api/yield')
def get_yield():
    try:
        data = list(current_app.db[COLLECTIONS['yields']].find({}))
        return jsonify(serialize_docs(data))
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@api_bp.route('/api/stress')
def get_stress():
    try:
        data = list(current_app.db[COLLECTIONS['stresses']].find({}))
        return jsonify(serialize_docs(data))
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@api_bp.route('/api/sectors')
def get_sectors():
    try:
        data = list(current_app.db[COLLECTIONS['sector_yields']].find({}))
        return jsonify(serialize_docs(data))
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@api_bp.route('/api/radar')
def get_radar():
    try:
        data = list(current_app.db[COLLECTIONS['radar']].find({}))
        return jsonify(serialize_docs(data))
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@api_bp.route('/api/alerts')
def get_alerts():
    try:
        data = list(current_app.db[COLLECTIONS['alerts']].find({}))
        return jsonify(serialize_docs(data))
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@api_bp.route('/api/map-sectors')
def get_map_sectors():
    try:
        data = list(current_app.db[COLLECTIONS['map_sectors']].find({}))
        return jsonify(serialize_docs(data))
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@api_bp.route('/api/stats')
def get_stats():
    """Aggregated dashboard statistics."""
    try:
        db = current_app.db
        analyses = list(db[COLLECTIONS['analyses']].find({}).sort('analysisDate', -1).limit(10))
        alerts = list(db[COLLECTIONS['alerts']].find({}))

        total_analyses = db[COLLECTIONS['analyses']].count_documents({})
        healthy_count = db[COLLECTIONS['analyses']].count_documents({'classification': 'Healthy'})
        diseased_count = db[COLLECTIONS['analyses']].count_documents({'classification': 'Diseased'})
        stressed_count = db[COLLECTIONS['analyses']].count_documents({'classification': 'Water-Stressed'})
        deficient_count = db[COLLECTIONS['analyses']].count_documents({'classification': 'Nutrient-Deficient'})

        high_alerts = sum(1 for a in alerts if a.get('severity') == 'High')

        return jsonify({
            'totalAnalyses': total_analyses,
            'healthyCount': healthy_count,
            'diseasedCount': diseased_count,
            'stressedCount': stressed_count,
            'deficientCount': deficient_count,
            'activeAlerts': len(alerts),
            'highAlerts': high_alerts,
            'healthRate': round((healthy_count / max(total_analyses, 1)) * 100, 1)
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500
