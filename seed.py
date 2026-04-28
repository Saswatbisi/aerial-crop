"""
Database seeder for AgriVision AI.
Seeds all MongoDB collections with realistic agricultural data.

Usage: python seed.py
"""
import os
from datetime import datetime
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

MONGODB_URI = os.getenv('MONGODB_URI')

# Attempt to load certifi for proper SSL certs
try:
    import certifi
    MONGO_TLS_CA = certifi.where()
except ImportError:
    MONGO_TLS_CA = None

DATABASE_NAME = 'agrivision'

# ─── Yield Data ────────────────────────────────────────────────
yield_data = [
    {'month': 'Jan', 'predicted': 4000, 'actual': 4100},
    {'month': 'Feb', 'predicted': 4500, 'actual': 4400},
    {'month': 'Mar', 'predicted': 4800, 'actual': 4900},
    {'month': 'Apr', 'predicted': 5100, 'actual': 5050},
    {'month': 'May', 'predicted': 5400, 'actual': 5500},
    {'month': 'Jun', 'predicted': 5800, 'actual': 5700},
    {'month': 'Jul', 'predicted': 6100, 'actual': 6200},
    {'month': 'Aug', 'predicted': 6400, 'actual': None},
    {'month': 'Sep', 'predicted': 6600, 'actual': None},
    {'month': 'Oct', 'predicted': 6900, 'actual': None},
]

# ─── Stress Data ───────────────────────────────────────────────
stress_data = [
    {'sector': 'Sector A', 'waterStress': 15, 'nutrientDeficiency': 5, 'disease': 2},
    {'sector': 'Sector B', 'waterStress': 5, 'nutrientDeficiency': 20, 'disease': 8},
    {'sector': 'Sector C', 'waterStress': 30, 'nutrientDeficiency': 10, 'disease': 5},
    {'sector': 'Sector D', 'waterStress': 10, 'nutrientDeficiency': 5, 'disease': 15},
]

# ─── Sector Yield ──────────────────────────────────────────────
sector_yield_data = [
    {'sector': 'Sector A', 'area': 320, 'health': 94, 'predicted': 1850, 'status': 'Healthy'},
    {'sector': 'Sector B', 'area': 280, 'health': 78, 'predicted': 1420, 'status': 'At Risk'},
    {'sector': 'Sector C', 'area': 410, 'health': 62, 'predicted': 1680, 'status': 'Critical'},
    {'sector': 'Sector D', 'area': 230, 'health': 88, 'predicted': 1250, 'status': 'Healthy'},
]

# ─── Radar Data ────────────────────────────────────────────────
radar_data = [
    {'metric': 'Moisture', 'A': 80, 'B': 55, 'C': 40, 'D': 75},
    {'metric': 'Nutrients', 'A': 85, 'B': 60, 'C': 65, 'D': 80},
    {'metric': 'Growth', 'A': 90, 'B': 70, 'C': 58, 'D': 85},
    {'metric': 'Canopy', 'A': 78, 'B': 65, 'C': 50, 'D': 82},
    {'metric': 'NDVI', 'A': 88, 'B': 60, 'C': 45, 'D': 79},
]

# ─── Alerts ────────────────────────────────────────────────────
alerts_data = [
    {'id': 1, 'type': 'Water Stress', 'sector': 'Sector C', 'severity': 'High', 'time': '10 mins ago', 'icon': 'droplets', 'color': 'amber', 'desc': 'Soil moisture dropped below critical threshold of 20%.'},
    {'id': 2, 'type': 'Nutrient Deficiency', 'sector': 'Sector B', 'severity': 'Medium', 'time': '1 hour ago', 'icon': 'leaf', 'color': 'orange', 'desc': 'Nitrogen levels are 35% below optimal range.'},
    {'id': 3, 'type': 'Disease Risk', 'sector': 'Sector D', 'severity': 'High', 'time': '3 hours ago', 'icon': 'alert-triangle', 'color': 'red', 'desc': 'Fungal spore count elevated. Immediate treatment advised.'},
    {'id': 4, 'type': 'Temperature Spike', 'sector': 'Sector A', 'severity': 'Low', 'time': '5 hours ago', 'icon': 'thermometer', 'color': 'blue', 'desc': 'Canopy temperature 2°C above weekly average.'},
    {'id': 5, 'type': 'Water Stress', 'sector': 'Sector B', 'severity': 'Medium', 'time': '8 hours ago', 'icon': 'droplets', 'color': 'amber', 'desc': 'Irrigation schedule may need adjustment.'},
    {'id': 6, 'type': 'Pest Detection', 'sector': 'Sector C', 'severity': 'Low', 'time': '1 day ago', 'icon': 'bug', 'color': 'purple', 'desc': 'CNN model detected early signs of aphid clusters.'},
]

# ─── Map Sectors ───────────────────────────────────────────────
map_sectors_data = [
    {'id': 'A', 'x': 10, 'y': 10, 'w': 38, 'h': 42, 'health': 94, 'color': '#10b981', 'label': 'Sector A\n320 ha'},
    {'id': 'B', 'x': 52, 'y': 10, 'w': 38, 'h': 42, 'health': 78, 'color': '#f59e0b', 'label': 'Sector B\n280 ha'},
    {'id': 'C', 'x': 10, 'y': 56, 'w': 38, 'h': 38, 'health': 62, 'color': '#ef4444', 'label': 'Sector C\n410 ha'},
    {'id': 'D', 'x': 52, 'y': 56, 'w': 38, 'h': 38, 'health': 88, 'color': '#10b981', 'label': 'Sector D\n230 ha'},
]

# ─── Sample Analyses ──────────────────────────────────────────
analyses_data = [
    {
        'imageUrl': '/uploads/sample-healthy.jpg',
        'fileName': 'field-sector-a-scan.jpg',
        'analysisDate': datetime(2026, 4, 28, 6, 30),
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
        'imageUrl': '/uploads/sample-diseased.jpg',
        'fileName': 'field-sector-c-scan.jpg',
        'analysisDate': datetime(2026, 4, 27, 14, 15),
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
        'imageUrl': '/uploads/sample-water-stress.jpg',
        'fileName': 'field-sector-b-scan.jpg',
        'analysisDate': datetime(2026, 4, 26, 10, 0),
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


def seed():
    if MONGO_TLS_CA:
        client = MongoClient(MONGODB_URI, tlsCAFile=MONGO_TLS_CA)
    else:
        client = MongoClient(MONGODB_URI, tlsAllowInvalidCertificates=True)
    db = client[DATABASE_NAME]

    print('[OK] Connected to MongoDB Atlas')

    # Clear existing collections
    collections = ['yields', 'stresses', 'sectoryields', 'radars', 'alerts', 'mapsectors', 'analyses']
    for col in collections:
        db[col].delete_many({})
    print('[OK] Cleared existing collections')

    # Insert data
    db['yields'].insert_many(yield_data)
    db['stresses'].insert_many(stress_data)
    db['sectoryields'].insert_many(sector_yield_data)
    db['radars'].insert_many(radar_data)
    db['alerts'].insert_many(alerts_data)
    db['mapsectors'].insert_many(map_sectors_data)
    db['analyses'].insert_many(analyses_data)

    print('[OK] Database seeded successfully:')
    print(f'   -> {len(yield_data)} yield records')
    print(f'   -> {len(stress_data)} stress records')
    print(f'   -> {len(sector_yield_data)} sector yield records')
    print(f'   -> {len(radar_data)} radar records')
    print(f'   -> {len(alerts_data)} alert records')
    print(f'   -> {len(map_sectors_data)} map sector records')
    print(f'   -> {len(analyses_data)} analysis records')

    client.close()
    print('[OK] Disconnected from MongoDB')


if __name__ == '__main__':
    seed()
