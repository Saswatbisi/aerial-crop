import random
import math


def simulate_classification(filename='image.jpg'):
    """
    Simulated CNN crop health classifier.

    Produces realistic classification results with weighted probability distributions.
    Designed as a pluggable service — replace this function with a real
    TensorFlow/PyTorch model call when ready.

    Returns:
        dict with classification, confidence, ndviScore, stressLevel,
        detectedIssues, recommendations, sector, and heatmapData.
    """
    rand = random.random()

    if rand < 0.50:
        classification = 'Healthy'
        confidence = round(85 + random.random() * 14, 1)
        ndvi_score = round(0.65 + random.random() * 0.25, 3)
        stress_level = 'Low'
        detected_issues = ['Minor canopy irregularities']
        recommendations = [
            'Continue current irrigation schedule.',
            'Monitor growth rate over next 2 weeks.',
            'Consider applying foliar micronutrients for enhanced yield.',
            'Schedule next drone flyover in 7 days.'
        ]

    elif rand < 0.75:
        classification = 'Diseased'
        confidence = round(78 + random.random() * 17, 1)
        ndvi_score = round(0.25 + random.random() * 0.25, 3)
        stress_level = 'High'
        detected_issues = [
            'Leaf discoloration detected (chlorosis)',
            'Possible fungal infection pattern',
            'Reduced canopy density in affected zone'
        ]
        recommendations = [
            'Apply targeted fungicide treatment within 48 hours.',
            'Isolate affected sector to prevent spread.',
            'Increase drainage to reduce moisture around roots.',
            'Send tissue sample to lab for pathogen identification.',
            'Re-scan in 3 days to track progression.'
        ]

    elif rand < 0.90:
        classification = 'Water-Stressed'
        confidence = round(80 + random.random() * 15, 1)
        ndvi_score = round(0.30 + random.random() * 0.25, 3)
        stress_level = 'Medium'
        detected_issues = [
            'Wilting detected in upper canopy',
            'Soil moisture below optimal threshold',
            'Leaf temperature elevated by 3-5°C'
        ]
        recommendations = [
            'Increase irrigation frequency by 30%.',
            'Apply mulch layer to reduce evaporation.',
            'Check drip irrigation lines for blockages.',
            'Consider deficit irrigation scheduling for water conservation.',
            'Monitor soil moisture sensors hourly during peak heat.'
        ]

    else:
        classification = 'Nutrient-Deficient'
        confidence = round(76 + random.random() * 18, 1)
        ndvi_score = round(0.35 + random.random() * 0.25, 3)
        stress_level = 'Medium'
        detected_issues = [
            'Interveinal chlorosis pattern detected',
            'Stunted growth in comparison to healthy sectors',
            'Pale leaf coloration across 40% of zone'
        ]
        recommendations = [
            'Apply nitrogen-rich fertilizer (46-0-0) at 25 kg/ha.',
            'Conduct soil pH test — target 6.0-6.5.',
            'Consider foliar spray with iron chelate solution.',
            'Review fertigation schedule and adjust NPK ratios.',
            'Retest soil nutrient levels in 10 days.'
        ]

    # Generate 8x8 heatmap grid
    base_stress = {
        'Healthy': 10,
        'Diseased': 65,
        'Water-Stressed': 50,
        'Nutrient-Deficient': 40
    }[classification]

    rows, cols = 8, 8
    grid = []
    for r in range(rows):
        row = []
        for c in range(cols):
            noise = (random.random() - 0.5) * 30
            value = max(0, min(100, round(base_stress + noise)))
            row.append(value)
        grid.append(row)

    # Random sector assignment
    sectors = ['Sector A', 'Sector B', 'Sector C', 'Sector D']
    sector = random.choice(sectors)

    return {
        'classification': classification,
        'confidence': confidence,
        'ndviScore': ndvi_score,
        'stressLevel': stress_level,
        'detectedIssues': detected_issues,
        'recommendations': recommendations,
        'sector': sector,
        'heatmapData': {
            'rows': rows,
            'cols': cols,
            'grid': grid
        }
    }
