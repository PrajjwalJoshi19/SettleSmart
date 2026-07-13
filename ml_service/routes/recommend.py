from flask import Blueprint, request, jsonify
from services.recommender import recommend_split

recommend_bp = Blueprint('recommend', __name__)

@recommend_bp.route('/recommend-split', methods=['POST'])
def get_recommendation():
    try:
        data = request.get_json()
        if not data:
            return jsonify({'recommendation': None, 'reason': 'no_body'}), 200
        result = recommend_split(
            data.get('group_id', ''),
            data.get('category', 'other'),
            int(data.get('amount_paise', 0)),
            int(data.get('member_count', 2))
        )
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'recommendation': None, 'reason': 'error', 'detail': str(e)}), 200
