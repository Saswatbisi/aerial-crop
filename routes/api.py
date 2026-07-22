from flask import Blueprint, jsonify
from models.store import fetch_collection, get_stats as fetch_dashboard_stats

api_bp = Blueprint('api', __name__)


@api_bp.route('/api/yield')
def get_yield():
    try:
        return jsonify(fetch_collection('yields'))
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@api_bp.route('/api/stress')
def get_stress():
    try:
        return jsonify(fetch_collection('stresses'))
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@api_bp.route('/api/sectors')
def get_sectors():
    try:
        return jsonify(fetch_collection('sector_yields'))
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@api_bp.route('/api/radar')
def get_radar():
    try:
        return jsonify(fetch_collection('radar'))
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@api_bp.route('/api/alerts')
def get_alerts():
    try:
        return jsonify(fetch_collection('alerts'))
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@api_bp.route('/api/map-sectors')
def get_map_sectors():
    try:
        return jsonify(fetch_collection('map_sectors'))
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@api_bp.route('/api/stats')
def get_stats():
    """Aggregated dashboard statistics."""
    try:
        return jsonify(fetch_dashboard_stats())
    except Exception as e:
        return jsonify({'error': str(e)}), 500

