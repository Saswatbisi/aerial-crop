"""
Seed PlantVillage images as analysis records in MongoDB.
Maps folder names to classifications and generates appropriate results.
"""
import os
import random
from datetime import datetime, timedelta
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

MONGODB_URI = os.getenv('MONGODB_URI')

import ssl
import certifi

# Python 3.14 has strict SSL that may not work with older Atlas clusters
# Use a custom SSL context with certifi certs
ctx = ssl.create_default_context(cafile=certifi.where())
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

client = MongoClient(MONGODB_URI, tls=True, tlsAllowInvalidCertificates=True)
db = client['agrivision']

# Map PlantVillage folder names to our classification system
CATEGORY_MAP = {
    'Potato___Late_blight': {
        'classification': 'Diseased',
        'label': 'Potato Late Blight',
        'stressLevel': 'High',
        'ndviRange': (0.20, 0.40),
        'confRange': (85, 97),
        'issues': [
            'Late blight lesions detected on leaf surface',
            'Dark brown necrotic spots with water-soaked margins',
            'Possible Phytophthora infestans infection',
        ],
        'recs': [
            'Apply fungicide (chlorothalonil or mancozeb) immediately.',
            'Remove and destroy infected foliage to prevent spore spread.',
            'Reduce overhead irrigation - switch to drip watering.',
            'Monitor surrounding plants within 10m radius.',
            'Re-scan affected sector in 48 hours to track progression.',
        ],
    },
    'Potato___Early_blight': {
        'classification': 'Diseased',
        'label': 'Potato Early Blight',
        'stressLevel': 'Medium',
        'ndviRange': (0.30, 0.50),
        'confRange': (82, 95),
        'issues': [
            'Concentric ring lesions (target spots) on lower leaves',
            'Early blight pattern consistent with Alternaria solani',
            'Yellowing around lesion margins',
        ],
        'recs': [
            'Apply copper-based fungicide or azoxystrobin.',
            'Remove heavily infected lower leaves to slow spread.',
            'Improve air circulation by adjusting plant spacing.',
            'Avoid working in fields when foliage is wet.',
            'Schedule follow-up scan in 5 days.',
        ],
    },
    'Potato___healthy': {
        'classification': 'Healthy',
        'label': 'Healthy Potato',
        'stressLevel': 'Low',
        'ndviRange': (0.70, 0.90),
        'confRange': (90, 99),
        'issues': [
            'No significant issues detected',
        ],
        'recs': [
            'Continue current management practices.',
            'Maintain consistent irrigation schedule.',
            'Monitor for early signs of blight during humid periods.',
            'Schedule routine drone flyover in 7 days.',
        ],
    },
    'Tomato_Late_blight': {
        'classification': 'Diseased',
        'label': 'Tomato Late Blight',
        'stressLevel': 'High',
        'ndviRange': (0.18, 0.38),
        'confRange': (84, 96),
        'issues': [
            'Late blight infection confirmed on tomato foliage',
            'Water-soaked gray-green spots progressing to brown',
            'White mold visible on underside of leaves',
        ],
        'recs': [
            'Apply systemic fungicide (metalaxyl) within 24 hours.',
            'Harvest any ripe fruit immediately to prevent loss.',
            'Stake or cage plants to improve airflow.',
            'Destroy crop debris - do NOT compost infected material.',
            'Consider resistant varieties for next planting cycle.',
        ],
    },
    'Tomato_healthy': {
        'classification': 'Healthy',
        'label': 'Healthy Tomato',
        'stressLevel': 'Low',
        'ndviRange': (0.72, 0.92),
        'confRange': (91, 99),
        'issues': [
            'No significant issues detected',
        ],
        'recs': [
            'Plant health is excellent - continue current care.',
            'Maintain 2.5cm weekly watering schedule.',
            'Apply calcium supplement to prevent blossom end rot.',
            'Schedule next scan in 10 days.',
        ],
    },
    'Pepper__bell___Bacterial_spot': {
        'classification': 'Diseased',
        'label': 'Bell Pepper Bacterial Spot',
        'stressLevel': 'High',
        'ndviRange': (0.25, 0.42),
        'confRange': (80, 94),
        'issues': [
            'Bacterial spot lesions on leaf surface',
            'Small dark raised spots with yellow halos',
            'Possible Xanthomonas campestris infection',
        ],
        'recs': [
            'Apply copper hydroxide spray as bacterial treatment.',
            'Avoid overhead watering to reduce bacterial spread.',
            'Remove and bag infected leaves for disposal.',
            'Rotate crops - avoid planting peppers in same location next season.',
            'Use disease-free seed stock for future plantings.',
        ],
    },
    'Pepper__bell___healthy': {
        'classification': 'Healthy',
        'label': 'Healthy Bell Pepper',
        'stressLevel': 'Low',
        'ndviRange': (0.68, 0.88),
        'confRange': (89, 98),
        'issues': [
            'No significant issues detected',
        ],
        'recs': [
            'Bell pepper health is optimal.',
            'Continue balanced fertilization (5-10-10 NPK).',
            'Monitor for aphid activity on new growth.',
            'Schedule routine inspection in 7 days.',
        ],
    },
}


def generate_heatmap(classification):
    """Generate heatmap matching classification severity."""
    base = {'Healthy': 10, 'Diseased': 65, 'Water-Stressed': 50, 'Nutrient-Deficient': 40}
    base_val = base.get(classification, 30)
    grid = []
    for r in range(8):
        row = []
        for c in range(8):
            noise = (random.random() - 0.5) * 30
            row.append(max(0, min(100, round(base_val + noise))))
        grid.append(row)
    return {'rows': 8, 'cols': 8, 'grid': grid}


def seed_plantvillage():
    uploads_dir = os.path.join(os.path.dirname(__file__), 'uploads')
    files = [f for f in os.listdir(uploads_dir) if f.endswith('.JPG') or f.endswith('.jpg') or f.endswith('.png')]

    # Clear old analyses
    db['analyses'].delete_many({})
    print('[OK] Cleared existing analyses')

    records = []
    sectors = ['Sector A', 'Sector B', 'Sector C', 'Sector D']

    for i, fname in enumerate(sorted(files)):
        # Determine category from filename prefix
        category = None
        for cat_key in CATEGORY_MAP:
            if fname.startswith(cat_key):
                category = cat_key
                break

        if not category:
            continue

        info = CATEGORY_MAP[category]
        ndvi = round(random.uniform(*info['ndviRange']), 3)
        conf = round(random.uniform(*info['confRange']), 1)

        record = {
            'imageUrl': f'/uploads/{fname}',
            'fileName': info['label'] + f' #{i+1}',
            'analysisDate': datetime.utcnow() - timedelta(hours=random.randint(0, 72)),
            'classification': info['classification'],
            'confidence': conf,
            'ndviScore': ndvi,
            'stressLevel': info['stressLevel'],
            'detectedIssues': info['issues'],
            'recommendations': info['recs'],
            'sector': random.choice(sectors),
            'heatmapData': generate_heatmap(info['classification']),
        }
        records.append(record)

    if records:
        db['analyses'].insert_many(records)

    print(f'[OK] Seeded {len(records)} PlantVillage analysis records:')

    # Count by classification
    from collections import Counter
    counts = Counter(r['classification'] for r in records)
    for cls, count in counts.items():
        print(f'   -> {count} {cls}')

    client.close()
    print('[OK] Done!')


if __name__ == '__main__':
    seed_plantvillage()
