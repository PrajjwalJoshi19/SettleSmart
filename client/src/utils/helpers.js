export const formatCurrency = (paise, showSign = false) => {
  const rupees = paise / 100;
  const formatted = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(Math.abs(rupees));
  if (showSign && paise > 0) return `+${formatted}`;
  if (showSign && paise < 0) return `-${formatted}`;
  return formatted;
};

export const formatDate = (dateStr) => {
  return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(dateStr));
};

export const getCategoryIcon = (category) => {
  const icons = { food: '🍽️', travel: '✈️', rent: '🏠', utilities: '💡', entertainment: '🎬', other: '📦' };
  return icons[category] || '📦';
};

export const getCategoryColor = (category) => {
  const colors = { food: '#F59E0B', travel: '#3B82F6', rent: '#8B5CF6', utilities: '#06B6D4', entertainment: '#EC4899', other: '#94A3B8' };
  return colors[category] || '#94A3B8';
};

export const getInitials = (name) => {
  if (!name) return '?';
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
};

export const getBalanceClass = (paise) => {
  if (paise > 0) return 'balance-positive';
  if (paise < 0) return 'balance-negative';
  return 'balance-zero';
};
