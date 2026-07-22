import uuid
from datetime import datetime
from bson import ObjectId
from flask import current_app
from models import COLLECTIONS, serialize_doc, serialize_docs

# Initial seed data for fallback in-memory database
YIELD_DATA = [
    {'_id': 'y1', 'month': 'Jan', 'predicted': 4000, 'actual': 4100},
    {'_id': 'y2', 'month': 'Feb', 'predicted': 4500, 'actual': 4400},
    {'_id': 'y3', 'month': 'Mar', 'predicted': 4800, 'actual': 4900},
    {'_id': 'y4', 'month': 'Apr', 'predicted': 5100, 'actual': 5050},
    {'_id': 'y5', 'month': 'May', 'predicted': 5400, 'actual': 5500},
    {'_id': 'y6', 'month': 'Jun', 'predicted': 5800, 'actual': 5700},
    {'_id': 'y7', 'month': 'Jul', 'predicted': 6100, 'actual': 6200},
    {'_id': 'y8', 'month': 'Aug', 'predicted': 6400, 'actual': None},
    {'_id': 'y9', 'month': 'Sep', 'predicted': 6600, 'actual': None},
    {'_id': 'y10', 'month': 'Oct', 'predicted': 6900, 'actual': None},
]

STRESS_DATA = [
    {'_id': 's1', 'sector': 'Sector A', 'waterStress': 15, 'nutrientDeficiency': 5, 'disease': 2},
    {'_id': 's2', 'sector': 'Sector B', 'waterStress': 5, 'nutrientDeficiency': 20, 'disease': 8},
    {'_id': 's3', 'sector': 'Sector C', 'waterStress': 30, 'nutrientDeficiency': 10, 'disease': 5},
    {'_id': 's4', 'sector': 'Sector D', 'waterStress': 10, 'nutrientDeficiency': 5, 'disease': 15},
]

SECTOR_YIELD_DATA = [
    {'_id': 'sy1', 'sector': 'Sector A', 'area': 320, 'health': 94, 'predicted': 1850, 'status': 'Healthy'},
    {'_id': 'sy2', 'sector': 'Sector B', 'area': 280, 'health': 78, 'predicted': 1420, 'status': 'At Risk'},
    {'_id': 'sy3', 'sector': 'Sector C', 'area': 410, 'health': 62, 'predicted': 1680, 'status': 'Critical'},
    {'_id': 'sy4', 'sector': 'Sector D', 'area': 230, 'health': 88, 'predicted': 1250, 'status': 'Healthy'},
]

RADAR_DATA = [
    {'_id': 'r1', 'metric': 'Moisture', 'A': 80, 'B': 55, 'C': 40, 'D': 75},
    {'_id': 'r2', 'metric': 'Nutrients', 'A': 85, 'B': 60, 'C': 65, 'D': 80},
    {'_id': 'r3', 'metric': 'Growth', 'A': 90, 'B': 70, 'C': 58, 'D': 85},
    {'_id': 'r4', 'metric': 'Canopy', 'A': 78, 'B': 65, 'C': 50, 'D': 82},
    {'_id': 'r5', 'metric': 'NDVI', 'A': 88, 'B': 60, 'C': 45, 'D': 79},
]

ALERTS_DATA = [
    {'_id': 'a1', 'id': 1, 'type': 'Water Stress', 'sector': 'Sector C', 'severity': 'High', 'time': '10 mins ago', 'icon': 'droplets', 'color': 'amber', 'desc': 'Soil moisture dropped below critical threshold of 20%.'},
    {'_id': 'a2', 'id': 2, 'type': 'Nutrient Deficiency', 'sector': 'Sector B', 'severity': 'Medium', 'time': '1 hour ago', 'icon': 'leaf', 'color': 'orange', 'desc': 'Nitrogen levels are 35% below optimal range.'},
    {'_id': 'a3', 'id': 3, 'type': 'Disease Risk', 'sector': 'Sector D', 'severity': 'High', 'time': '3 hours ago', 'icon': 'alert-triangle', 'color': 'red', 'desc': 'Fungal spore count elevated. Immediate treatment advised.'},
    {'_id': 'a4', 'id': 4, 'type': 'Temperature Spike', 'sector': 'Sector A', 'severity': 'Low', 'time': '5 hours ago', 'icon': 'thermometer', 'color': 'blue', 'desc': 'Canopy temperature 2°C above weekly average.'},
    {'_id': 'a5', 'id': 5, 'type': 'Water Stress', 'sector': 'Sector B', 'severity': 'Medium', 'time': '8 hours ago', 'icon': 'droplets', 'color': 'amber', 'desc': 'Irrigation schedule may need adjustment.'},
    {'_id': 'a6', 'id': 6, 'type': 'Pest Detection', 'sector': 'Sector C', 'severity': 'Low', 'time': '1 day ago', 'icon': 'bug', 'color': 'purple', 'desc': 'CNN model detected early signs of aphid clusters.'},
]

MAP_SECTORS_DATA = [
    {'_id': 'm1', 'id': 'A', 'x': 10, 'y': 10, 'w': 38, 'h': 42, 'health': 94, 'color': '#10b981', 'label': 'Sector A\n320 ha'},
    {'_id': 'm2', 'id': 'B', 'x': 52, 'y': 10, 'w': 38, 'h': 42, 'health': 78, 'color': '#f59e0b', 'label': 'Sector B\n280 ha'},
    {'_id': 'm3', 'id': 'C', 'x': 10, 'y': 56, 'w': 38, 'h': 38, 'health': 62, 'color': '#ef4444', 'label': 'Sector C\n410 ha'},
    {'_id': 'm4', 'id': 'D', 'x': 52, 'y': 56, 'w': 38, 'h': 38, 'health': 88, 'color': '#10b981', 'label': 'Sector D\n230 ha'},
]

ANALYSES_DATA = [
    {
        '_id': 'an1',
        'imageUrl': '/uploads/sample-healthy.jpg',
        'fileName': 'field-sector-a-scan.jpg',
        'analysisDate': '2026-04-28T06:30:00',
        'classification': 'Healthy',
        'confidence': 96.2,
        'ndviScore': 0.847,
        'stressLevel': 'Low',
        'detectedIssues': ['Minor canopy irregularities'],
        'recommendations': [
            'Continue current irrigation schedule.',
            'Monitor growth rate over next 2 weeks.',
            'Consider applying foliar micronutrients for enhanced yield.',
            'Schedule next drone flyover in 7 days.'
        ],
        'sector': 'Sector A',
        'heatmapData': {
            'rows': 8, 'cols': 8,
            'grid': [
                [5,8,12,6,10,7,3,9],[10,4,6,15,8,12,5,7],
                [3,11,8,5,9,6,14,4],[7,5,10,3,12,8,6,11],
                [12,9,4,8,5,15,7,3],[6,14,7,11,3,9,10,5],
                [4,8,13,6,10,4,8,12],[9,3,5,8,7,11,6,10]
            ]
        }
    },
    {
        '_id': 'an2',
        'imageUrl': '/uploads/sample-diseased.jpg',
        'fileName': 'field-sector-c-scan.jpg',
        'analysisDate': '2026-04-27T14:15:00',
        'classification': 'Diseased',
        'confidence': 89.7,
        'ndviScore': 0.321,
        'stressLevel': 'High',
        'detectedIssues': [
            'Leaf discoloration detected (chlorosis)',
            'Possible fungal infection pattern',
            'Reduced canopy density in affected zone'
        ],
        'recommendations': [
            'Apply targeted fungicide treatment within 48 hours.',
            'Isolate affected sector to prevent spread.',
            'Increase drainage to reduce moisture around roots.',
            'Send tissue sample to lab for pathogen identification.',
            'Re-scan in 3 days to track progression.'
        ],
        'sector': 'Sector C',
        'heatmapData': {
            'rows': 8, 'cols': 8,
            'grid': [
                [45,58,72,66,80,75,63,49],[50,64,78,85,88,82,70,55],
                [43,60,74,90,92,86,68,52],[55,68,82,95,98,90,75,60],
                [48,62,78,88,93,85,72,56],[42,56,70,82,86,78,65,48],
                [38,50,64,75,80,72,58,44],[35,45,58,68,72,66,52,40]
            ]
        }
    },
    {
        '_id': 'an3',
        'imageUrl': '/uploads/sample-water-stress.jpg',
        'fileName': 'field-sector-b-scan.jpg',
        'analysisDate': '2026-04-26T10:00:00',
        'classification': 'Water-Stressed',
        'confidence': 91.4,
        'ndviScore': 0.425,
        'stressLevel': 'Medium',
        'detectedIssues': [
            'Wilting detected in upper canopy',
            'Soil moisture below optimal threshold',
            'Leaf temperature elevated by 3-5°C'
        ],
        'recommendations': [
            'Increase irrigation frequency by 30%.',
            'Apply mulch layer to reduce evaporation.',
            'Check drip irrigation lines for blockages.',
            'Consider deficit irrigation scheduling for water conservation.',
            'Monitor soil moisture sensors hourly during peak heat.'
        ],
        'sector': 'Sector B',
        'heatmapData': {
            'rows': 8, 'cols': 8,
            'grid': [
                [30,38,45,52,48,42,35,28],[35,44,55,60,58,50,40,32],
                [40,50,62,68,65,56,45,38],[44,55,68,75,72,62,50,42],
                [42,52,65,72,70,58,48,40],[38,48,58,65,62,54,44,36],
                [32,42,52,58,55,48,38,30],[28,36,45,52,48,42,34,26]
            ]
        }
    }
]

MEMORY_STORE = {
    'yields': [dict(d) for d in YIELD_DATA],
    'stresses': [dict(d) for d in STRESS_DATA],
    'sectoryields': [dict(d) for d in SECTOR_YIELD_DATA],
    'radars': [dict(d) for d in RADAR_DATA],
    'alerts': [dict(d) for d in ALERTS_DATA],
    'mapsectors': [dict(d) for d in MAP_SECTORS_DATA],
    'analyses': [dict(d) for d in ANALYSES_DATA],
}


def get_db():
    """Return MongoDB db instance if connected, else None."""
    if hasattr(current_app, 'db') and current_app.db is not None:
        return current_app.db
    return None


def fetch_collection(collection_key):
    """Fetch documents from MongoDB or in-memory store."""
    db = get_db()
    if db is not None:
        col_name = COLLECTIONS.get(collection_key, collection_key)
        docs = list(db[col_name].find({}))
        return serialize_docs(docs)
    else:
        mem_key = COLLECTIONS.get(collection_key, collection_key)
        items = MEMORY_STORE.get(mem_key, [])
        return serialize_docs(items)


def insert_analysis(analysis_doc):
    """Insert analysis document into MongoDB or in-memory store."""
    db = get_db()
    if db is not None:
        col_name = COLLECTIONS['analyses']
        inserted = db[col_name].insert_one(analysis_doc)
        analysis_doc['_id'] = str(inserted.inserted_id)
        if isinstance(analysis_doc.get('analysisDate'), datetime):
            analysis_doc['analysisDate'] = analysis_doc['analysisDate'].isoformat()
    else:
        new_id = f"demo-{uuid.uuid4().hex[:12]}"
        analysis_doc['_id'] = new_id
        if isinstance(analysis_doc.get('analysisDate'), datetime):
            analysis_doc['analysisDate'] = analysis_doc['analysisDate'].isoformat()
        MEMORY_STORE[COLLECTIONS['analyses']].insert(0, dict(analysis_doc))

    return analysis_doc


def list_analyses(limit=50):
    """List recent analyses from DB or fallback memory store."""
    db = get_db()
    if db is not None:
        col_name = COLLECTIONS['analyses']
        data = list(db[col_name].find({}).sort('analysisDate', -1).limit(limit))
        return serialize_docs(data)
    else:
        items = MEMORY_STORE.get(COLLECTIONS['analyses'], [])
        return serialize_docs(items[:limit])


def get_analysis_by_id(analysis_id):
    """Get single analysis by ID from DB or fallback memory store."""
    db = get_db()
    if db is not None:
        col_name = COLLECTIONS['analyses']
        try:
            doc = db[col_name].find_one({'_id': ObjectId(analysis_id)})
        except Exception:
            doc = db[col_name].find_one({'_id': analysis_id})
        return serialize_doc(doc)
    else:
        items = MEMORY_STORE.get(COLLECTIONS['analyses'], [])
        for item in items:
            if str(item.get('_id')) == str(analysis_id):
                return serialize_doc(dict(item))
        return None


def delete_analysis_by_id(analysis_id):
    """Delete analysis by ID from DB or fallback memory store."""
    db = get_db()
    if db is not None:
        col_name = COLLECTIONS['analyses']
        try:
            doc = db[col_name].find_one({'_id': ObjectId(analysis_id)})
        except Exception:
            doc = db[col_name].find_one({'_id': analysis_id})

        if doc:
            db[col_name].delete_one({'_id': doc['_id']})
            return doc
        return None
    else:
        col_name = COLLECTIONS['analyses']
        items = MEMORY_STORE.get(col_name, [])
        for i, item in enumerate(items):
            if str(item.get('_id')) == str(analysis_id):
                removed = items.pop(i)
                return removed
        return None


def get_stats():
    """Get dashboard stats from DB or fallback memory store."""
    db = get_db()
    if db is not None:
        col_analyses = db[COLLECTIONS['analyses']]
        col_alerts = db[COLLECTIONS['alerts']]

        total_analyses = col_analyses.count_documents({})
        healthy_count = col_analyses.count_documents({'classification': 'Healthy'})
        diseased_count = col_analyses.count_documents({'classification': 'Diseased'})
        stressed_count = col_analyses.count_documents({'classification': 'Water-Stressed'})
        deficient_count = col_analyses.count_documents({'classification': 'Nutrient-Deficient'})

        alerts = list(col_alerts.find({}))
        high_alerts = sum(1 for a in alerts if a.get('severity') == 'High')
    else:
        analyses = MEMORY_STORE.get(COLLECTIONS['analyses'], [])
        alerts = MEMORY_STORE.get(COLLECTIONS['alerts'], [])

        total_analyses = len(analyses)
        healthy_count = sum(1 for a in analyses if a.get('classification') == 'Healthy')
        diseased_count = sum(1 for a in analyses if a.get('classification') == 'Diseased')
        stressed_count = sum(1 for a in analyses if a.get('classification') == 'Water-Stressed')
        deficient_count = sum(1 for a in analyses if a.get('classification') == 'Nutrient-Deficient')

        high_alerts = sum(1 for a in alerts if a.get('severity') == 'High')

    health_rate = round((healthy_count / max(total_analyses, 1)) * 100, 1)

    return {
        'totalAnalyses': total_analyses,
        'healthyCount': healthy_count,
        'diseasedCount': diseased_count,
        'stressedCount': stressed_count,
        'deficientCount': deficient_count,
        'activeAlerts': len(alerts),
        'highAlerts': high_alerts,
        'healthRate': health_rate
    }
