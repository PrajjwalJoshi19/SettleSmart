import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from flask import Flask, jsonify
from flask_cors import CORS
from routes.train import train_bp
from routes.anomaly import anomaly_bp

app = Flask(__name__)
CORS(app)

app.register_blueprint(train_bp, url_prefix='/api')
app.register_blueprint(anomaly_bp, url_prefix='/api')

@app.route('/health')
def health():
    return jsonify({'status': 'ML service running', 'version': '1.0.0', 'algorithms': ['IsolationForest']}), 200

@app.errorhandler(404)
def not_found(e):
    return jsonify({'success': False, 'message': 'ML endpoint not found'}), 404

@app.errorhandler(500)
def server_error(e):
    return jsonify({'success': False, 'message': 'ML service internal error'}), 500

if __name__ == '__main__':
    print('SettleSmart ML Service starting on port 5001...')
    app.run(host='0.0.0.0', port=5001, debug=True)
