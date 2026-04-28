from bson import ObjectId
from datetime import datetime


def serialize_doc(doc):
    """Convert a MongoDB document to JSON-serializable dict."""
    if doc is None:
        return None
    doc['_id'] = str(doc['_id'])
    # Convert datetime objects
    for key, value in doc.items():
        if isinstance(value, datetime):
            doc[key] = value.isoformat()
        elif isinstance(value, ObjectId):
            doc[key] = str(value)
    return doc


def serialize_docs(docs):
    """Convert a list of MongoDB documents to JSON-serializable list."""
    return [serialize_doc(doc) for doc in docs]


# ─── Collection Names ──────────────────────────────────────────
COLLECTIONS = {
    'yields': 'yields',
    'stresses': 'stresses',
    'sector_yields': 'sectoryields',
    'radar': 'radars',
    'alerts': 'alerts',
    'map_sectors': 'mapsectors',
    'analyses': 'analyses',
}
