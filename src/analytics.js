import "../style.css";

async function renderRadarChart() {
    try {
        const res = await fetch('http://127.0.0.1:8000/api/analytics/model-comparison');
        const data = await res.json();

        const options = {
            series: data.series,
            chart: { height: 350, type: 'radar', dropShadow: { enabled: true, blur: 1, left: 1, top: 1 } },
            title: { text: '' },
            stroke: { width: 2 },
            fill: { opacity: 0.2 },
            markers: { size: 4, hover: { size: 8 } },
            xaxis: { categories: data.categories, labels: { style: { colors: ['#fff', '#fff', '#fff', '#fff'], fontSize: '12px', fontFamily: 'DM Sans' } } },
            yaxis: { show: false, min: 70, max: 100 },
            theme: { mode: 'dark', palette: 'palette1' },
            colors: ['#1D9E75', '#3B82F6', '#8B5CF6'] // Green, Blue, Purple
        };

        const chart = new ApexCharts(document.querySelector("#radar-chart"), options);
        chart.render();
    } catch (e) { console.error("Radar Chart Failed", e); }
}

async function renderHeatmap() {
    try {
        const res = await fetch('http://127.0.0.1:8000/api/analytics/confusion-matrix');
        const data = await res.json();

        const options = {
            series: data.series,
            chart: { height: 350, type: 'heatmap', toolbar: { show: false } },
            dataLabels: { enabled: true, style: { fontSize: '10px', fontFamily: 'JetBrains Mono' } },
            colors: ["#2563EB"], // Blue heat scale
            xaxis: { categories: data.labels, labels: { style: { colors: '#94A3B8', fontSize: '10px' } } },
            yaxis: { labels: { style: { colors: '#94A3B8', fontSize: '10px', fontWeight: 'bold' } } },
            theme: { mode: 'dark' },
            plotOptions: { heatmap: { shadeIntensity: 0.5, radius: 4, useFillColorAsStroke: false } }
        };

        const chart = new ApexCharts(document.querySelector("#heatmap-chart"), options);
        chart.render();
    } catch (e) { console.error("Heatmap Failed", e); }
}

// Fire them up!
renderRadarChart();
renderHeatmap();