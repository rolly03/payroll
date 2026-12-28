// Render all Lucide outline icons
if (window.lucide) {
  lucide.createIcons();
}

// Gross Pay Bar Chart
const ctx = document.getElementById('grossPayChart');

if (ctx) {
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Dec 15, 2026'],
      datasets: [
        {
          label: 'Gross Pay',
          data: [26641.65],
          backgroundColor: '#0b7a53',
          hoverBackgroundColor: '#085c3e',
          borderRadius: 6,
          barThickness: 48,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          callbacks: {
            label: (context) =>
              '₱' +
              context.parsed.y.toLocaleString('en-PH', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              }),
          },
        },
      },
      scales: {
        x: {
          grid: {
            display: false,
          },
          ticks: {
            color: '#6b7280',
            font: {
              family: 'Inter, sans-serif',
              size: 12,
            },
          },
        },
        y: {
          beginAtZero: true,
          suggestedMax: 30000,
          grid: {
            color: '#eef2f1',
          },
          ticks: {
            color: '#6b7280',
            font: {
              family: 'Inter, sans-serif',
              size: 12,
            },
            callback: (value) => '₱' + value.toLocaleString('en-PH'),
          },
        },
      },
    },
  });
}