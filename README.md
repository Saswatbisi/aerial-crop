# AgriVision AI — Aerial Crop Monitoring System

AI-powered aerial crop monitoring system for precision agriculture. Analyze crop health using CNN classification, NDVI mapping, stress heatmaps, and yield prediction.

## Features

- **CNN Plant Health Classifier** — Classifies crops as Healthy, Diseased, Water-Stressed, or Nutrient-Deficient
- **Image Upload & Analysis** — Drag-and-drop or camera capture with instant AI analysis
- **Stress Heatmap Visualization** — 8x8 canvas-rendered stress grids with green-yellow-red gradient
- **NDVI Scoring** — Normalized Difference Vegetation Index per analysis
- **Geospatial Map** — Interactive SVG sector overlays with NDVI/Thermal/Moisture layers
- **Yield Prediction** — LSTM forecast charts with actual vs predicted yield
- **Alert System** — Severity-based alerts with resolve/inspect actions
- **PlantVillage Dataset** — Pre-loaded analysis records from real plant disease images

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Python Flask |
| Database | MongoDB Atlas |
| Image Processing | Pillow (optional) |
| Frontend | Vanilla HTML/CSS/JS |
| Charts | Chart.js |
| Icons | Lucide Icons |
| Fonts | Inter (Google Fonts) |

## Setup

```bash
# Install dependencies
pip install Flask pymongo[srv] python-dotenv Werkzeug certifi

# Create .env file
echo "MONGODB_URI=your_mongodb_atlas_uri" > .env
echo "SECRET_KEY=your_secret_key" >> .env

# Seed database
python seed.py

# (Optional) Seed PlantVillage dataset
python seed_plantvillage.py

# Run server
python app.py
```

Visit **http://localhost:5000**

## Project Structure

```
├── app.py                  # Flask application
├── config.py               # Configuration
├── seed.py                 # Database seeder
├── seed_plantvillage.py    # PlantVillage dataset seeder
├── models/                 # MongoDB helpers
├── routes/
│   ├── api.py              # Data API (yield, stress, alerts, etc.)
│   ├── upload.py           # Image upload + CNN analysis
│   └── analysis.py         # Analysis CRUD
├── services/
│   ├── classifier.py       # Simulated CNN classifier
│   └── image_processor.py  # Image processing
├── templates/
│   └── index.html          # SPA shell
└── static/
    ├── css/style.css        # Design system
    └── js/                  # Frontend modules
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/yield` | Yield prediction data |
| GET | `/api/stress` | Stress analysis by sector |
| GET | `/api/sectors` | Sector yield breakdown |
| GET | `/api/radar` | Radar chart metrics |
| GET | `/api/alerts` | Active alerts |
| GET | `/api/map-sectors` | Geospatial sector data |
| GET | `/api/stats` | Dashboard statistics |
| GET | `/api/analyses` | All analysis records |
| POST | `/api/upload` | Upload image |
| POST | `/api/analyze` | Upload + run CNN analysis |
| DELETE | `/api/analyses/:id` | Delete analysis |

## License

MIT
