import React from 'react';
import { AlertTriangle } from 'lucide-react';
import Modal from './ui/Modal';
import Button from './ui/Button';
import { formatCurrency } from '../utils/helpers';

export default function AnomalyWarningModal({ isOpen, onClose, onProceed, anomalyData, expenseTitle }) {
  if (!anomalyData?.is_anomaly) return null;
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Unusual Expense Detected">
      <div className="space-y-4">
        <div className="flex items-start gap-3 p-4 rounded-xl" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)' }}>
          <AlertTriangle className="text-negative mt-0.5 shrink-0" size={20} />
          <div>
            <p className="text-text-primary font-medium">{expenseTitle}</p>
            <p className="text-text-secondary text-sm mt-1">
              This amount is significantly higher than usual for this category in your group.
            </p>
            {anomalyData.group_average_paise && (
              <p className="text-text-secondary text-sm mt-1">
                Group average: <span className="text-text-primary font-medium">{formatCurrency(anomalyData.group_average_paise)}</span>
              </p>
            )}
          </div>
        </div>
        {anomalyData.severity === 'high' && (
          <p className="text-xs text-text-muted">Severity: <span className="text-negative font-medium">High</span> — more than 3× the typical amount</p>
        )}
        <div className="flex gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} className="flex-1">Review Expense</Button>
          <Button variant="danger" onClick={onProceed} className="flex-1">Add Anyway</Button>
        </div>
      </div>
    </Modal>
  );
}
