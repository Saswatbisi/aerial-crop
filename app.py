import os
from flask import Flask, send_from_directory
from pymongo import MongoClient
from config import Config


def create_app():
    app = Flask(__name__, static_folder='static', template_folder='templates')
    app.config.from_object(Config)

    # Ensure uploads directory exists
    try:
        os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
    except Exception as e:
        print(f"[WARN] Could not create UPLOAD_FOLDER: {e}")

    # --- MongoDB Connection ------------------------------------
    mongodb_uri = app.config.get('MONGODB_URI')
    if mongodb_uri:
        try:
            client = MongoClient(mongodb_uri, tls=True, tlsAllowInvalidCertificates=True)
            app.db = client[app.config.get('DATABASE_NAME', 'agrivision')]
            print('[OK] Connected to MongoDB Atlas')
        except Exception as e:
            print(f'[ERROR] Failed to connect to MongoDB: {e}')
            app.db = None
    else:
        app.db = None
        print('[WARN] MONGODB_URI not provided, skipping MongoDB initialization')

    # --- Register Blueprints -----------------------------------
    from routes.api import api_bp
    from routes.upload import upload_bp
    from routes.analysis import analysis_bp

    app.register_blueprint(api_bp)
    app.register_blueprint(upload_bp)
    app.register_blueprint(analysis_bp)

    # ─── Serve uploaded images ─────────────────────────────────
    @app.route('/uploads/<path:filename>')
    def serve_upload(filename):
        return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

    # ─── SPA catch-all ─────────────────────────────────────────
    @app.route('/')
    def index():
        from flask import render_template
        return render_template('index.html')

    # ─── CORS headers ─────────────────────────────────────────
    @app.after_request
    def after_request(response):
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS')
        return response

    return app


# Expose top-level WSGI entry point for Vercel
app = create_app()

if __name__ == '__main__':
    print('[AgriVision AI] Server running on http://localhost:5000')
    app.run(debug=True, host='0.0.0.0', port=5000)

