from flask import Blueprint, request, jsonify
from services.recommender import train_recommender
from services.anomaly_detector import train_anomaly_detector

train_bp = Blueprint('train', __name__)

@train_bp.route('/train', methods=['POST'])
def train():
    try:
        data = request.get_json()
        if not data:
            return jsonify({'success': False, 'message': 'No JSON body'}), 400
        group_id = data.get('group_id')
        expenses = data.get('expenses', [])
        if not group_id:
            return jsonify({'success': False, 'message': 'group_id is required'}), 400
        recommender_result = train_recommender(group_id, expenses)
        categories = {}
        for e in expenses:
            cat = e.get('category', 'other')
            categories.setdefault(cat, []).append(e)
        anomaly_results = {cat: train_anomaly_detector(group_id, cat, cat_expenses) for cat, cat_expenses in categories.items()}
        return jsonify({'success': True, 'recommender': recommender_result, 'anomaly_detectors': anomaly_results}), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
