import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { useTheme } from '../../context/ThemeContext';
import { formatCurrency } from '../../utils/formatters';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const CashflowChart = ({ trendData = [], currency = 'PHP' }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const textColor = isDark ? '#94a3b8' : '#464554';
  const gridColor = isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(199, 196, 215, 0.35)';

  const data = {
    labels: trendData.map((item) => item.label),
    datasets: [
      {
        label: 'Income',
        data: trendData.map((item) => item.income),
        backgroundColor: isDark ? '#818cf8' : '#4648d4',
        borderRadius: 6,
        barPercentage: 0.65,
        categoryPercentage: 0.6,
      },
      {
        label: 'Expenses',
        data: trendData.map((item) => item.expense),
        backgroundColor: isDark ? '#f472b6' : '#a855f7',
        borderRadius: 6,
        barPercentage: 0.65,
        categoryPercentage: 0.6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        align: 'end',
        labels: {
          color: textColor,
          usePointStyle: true,
          pointStyle: 'circle',
          boxWidth: 8,
          font: {
            family: "'Plus Jakarta Sans', sans-serif",
            size: 12,
            weight: '600',
          },
        },
      },
      tooltip: {
        backgroundColor: isDark ? '#0f111a' : '#0b1c30',
        titleFont: { family: "'Plus Jakarta Sans', sans-serif", size: 12 },
        bodyFont: { family: "'Plus Jakarta Sans', sans-serif", size: 12 },
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y, currency)}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: {
          color: textColor,
          font: { family: "'Plus Jakarta Sans', sans-serif", size: 11 },
        },
      },
      y: {
        beginAtZero: true,
        grid: { color: gridColor },
        ticks: {
          color: textColor,
          font: { family: "'Plus Jakarta Sans', sans-serif", size: 11 },
          callback: (value) => {
            if (value >= 1000) return `${(value / 1000).toFixed(0)}k`;
            return value;
          },
        },
      },
    },
  };

  return (
    <div style={{ height: '260px', width: '100%' }}>
      <Bar data={data} options={options} />
    </div>
  );
};

export default CashflowChart;