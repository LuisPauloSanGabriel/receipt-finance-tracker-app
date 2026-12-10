import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { useTheme } from '../../context/ThemeContext';
import { formatCurrency } from '../../utils/formatters';

ChartJS.register(ArcElement, Tooltip, Legend);

const PALETTE = [
  '#4648d4', // Primary Indigo
  '#8b5cf6', // Soft Violet
  '#06b6d4', // Soft Cyan
  '#10b981', // Mint Emerald
  '#f59e0b', // Warm Amber
  '#ec4899', // Rose Pink
  '#6366f1', // Periwinkle
  '#64748b', // Slate
];

const CategoryDoughnutChart = ({ categories = [], totalExpenses = 0, currency = 'PHP' }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  if (!categories || categories.length === 0) {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center py-5 text-center">
        <i className="bi bi-pie-chart fs-2 text-body-secondary mb-2"></i>
        <p className="small text-body-secondary mb-0">
          No expenses logged this month yet.
        </p>
      </div>
    );
  }

  const data = {
    labels: categories.map((c) => c.category),
    datasets: [
      {
        data: categories.map((c) => c.total),
        backgroundColor: categories.map((_, idx) => PALETTE[idx % PALETTE.length]),
        borderColor: isDark ? '#181b28' : '#ffffff',
        borderWidth: 3,
        hoverOffset: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: isDark ? '#0f111a' : '#0b1c30',
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => {
            const val = ctx.parsed || 0;
            const pct = totalExpenses > 0 ? ((val / totalExpenses) * 100).toFixed(1) : 0;
            return ` ${ctx.label}: ${formatCurrency(val, currency)} (${pct}%)`;
          },
        },
      },
    },
  };

  return (
    <div className="d-flex flex-column gap-3">
      {/* Doughnut Ring with Centered Total */}
      <div className="position-relative mx-auto" style={{ width: '185px', height: '185px' }}>
        <Doughnut data={data} options={options} />
        <div
          className="position-absolute top-50 start-50 translate-middle text-center"
          style={{ pointerEvents: 'none' }}
        >
          <span className="d-block text-body-secondary" style={{ fontSize: '0.7rem' }}>
            Total Spent
          </span>
          <span className="fw-bold small tabular-nums">
            {formatCurrency(totalExpenses, currency)}
          </span>
        </div>
      </div>

      {/* Custom Legend Breakdown */}
      <div className="d-flex flex-column gap-2 mt-1">
        {categories.slice(0, 5).map((item, idx) => {
          const pct = totalExpenses > 0 ? Math.round((item.total / totalExpenses) * 100) : 0;
          return (
            <div key={item.category} className="d-flex align-items-center justify-content-between small">
              <div className="d-flex align-items-center gap-2 text-truncate">
                <span
                  className="rounded-circle flex-shrink-0"
                  style={{
                    width: '10px',
                    height: '10px',
                    backgroundColor: PALETTE[idx % PALETTE.length],
                  }}
                ></span>
                <span className="text-truncate fw-medium">{item.category}</span>
              </div>
              <span className="tabular-nums text-body-secondary ms-2 text-nowrap">
                <strong style={{ color: 'var(--ft-text-primary)' }}>
                  {formatCurrency(item.total, currency)}
                </strong>{' '}
                ({pct}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryDoughnutChart;