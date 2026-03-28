document.addEventListener('DOMContentLoaded', function () {
    // Custom plugin to draw text in the center of the doughnut
    const centerTextPlugin = {
        id: 'centerText',
        afterDraw: (chart) => {
            if (chart.config.options.plugins.centerText) {
                const { ctx, chartArea: { top, bottom, left, right, width, height } } = chart;
                const text = chart.config.options.plugins.centerText.text;
                const subtext = chart.config.options.plugins.centerText.subtext || '';

                ctx.save();

                // Draw Main Text
                ctx.font = 'bold 24px Inter, sans-serif';
                ctx.fillStyle = '#111827';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                const centerX = (left + right) / 2;
                const centerY = (top + bottom) / 2;

                if (subtext) {
                    ctx.fillText(text, centerX, centerY - 10);
                    // Draw Subtext
                    ctx.font = '500 12px Inter, sans-serif';
                    ctx.fillStyle = '#6b7280';
                    ctx.fillText(subtext, centerX, centerY + 15);
                } else {
                    ctx.fillText(text, centerX, centerY);
                }

                ctx.restore();
            }
        }
    };

    // Shared chart options for doughnut charts
    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    usePointStyle: true,
                    padding: 15,
                    font: {
                        size: 11
                    }
                }
            }
        },
        cutout: '75%'
    };

    // 1. Total Shipment & Pending Chart
    const shipmentStatusCtx = document.getElementById('shipmentStatusChart').getContext('2d');
    new Chart(shipmentStatusCtx, {
        type: 'doughnut',
        data: {
            labels: ['Total Shipment', 'Pending'],
            datasets: [{
                data: [128, 45], // Example values
                backgroundColor: ['#6366f1', '#e5e7eb'],
                borderWidth: 0
            }]
        },
        plugins: [centerTextPlugin],
        options: {
            ...commonOptions,
            plugins: {
                ...commonOptions.plugins,
                centerText: {
                    text: '128',
                    subtext: 'Total'
                }
            }
        }
    });

    // 2. On Route & Delivered Chart
    const deliveryOverviewCtx = document.getElementById('deliveryOverviewChart').getContext('2d');
    new Chart(deliveryOverviewCtx, {
        type: 'doughnut',
        data: {
            labels: ['On Route', 'Delivered'],
            datasets: [{
                data: [128, 51], // Example values
                backgroundColor: ['#f59e0b', '#10b981'],
                borderWidth: 0
            }]
        },
        plugins: [centerTextPlugin],
        options: {
            ...commonOptions,
            plugins: {
                ...commonOptions.plugins,
                centerText: {
                    text: '179',
                    subtext: 'Activity'
                }
            }
        }
    });
});
