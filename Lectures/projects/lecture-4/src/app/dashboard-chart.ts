export interface DashboardChartDataset {
  label?: string;
  data: number[];
  borderColor?: string;
  backgroundColor?: string | string[];
  fill?: boolean;
  tension?: number;
  pointRadius?: number;
  pointHoverRadius?: number;
  borderWidth?: number;
}

export interface DashboardChartSpec {
  id: string;
  type: 'line' | 'bar' | 'doughnut';
  labels: string[];
  datasets: DashboardChartDataset[];
  axes?: boolean;
  legend?: boolean;
}

export interface DashboardChartConfiguration {
  type: DashboardChartSpec['type'];
  data: {
    labels: string[];
    datasets: DashboardChartDataset[];
  };
  options: {
    responsive: boolean;
    maintainAspectRatio: boolean;
    color: string;
    interaction: {
      mode: 'index';
      intersect: boolean;
    };
    plugins: {
      legend: {
        display: boolean;
        labels: { color: string };
      };
      tooltip: {
        enabled: boolean;
        mode: 'index';
        intersect: boolean;
        backgroundColor: string;
        titleColor: string;
        bodyColor: string;
        borderColor: string;
        borderWidth: number;
        padding: number;
        displayColors: boolean;
        usePointStyle: boolean;
      };
    };
    scales?: {
      x: {
        ticks: { color: string };
        grid: { color: string };
      };
      y: {
        beginAtZero: boolean;
        ticks: { color: string };
        grid: { color: string };
      };
    };
  };
}

export interface DashboardChartInstance {
  destroy(): void;
}

type ChartConstructor = new (
  canvas: HTMLCanvasElement,
  config: DashboardChartConfiguration,
) => DashboardChartInstance;

declare global {
  interface Window {
    Chart?: ChartConstructor;
  }
}

const COLOR_MODE_CHANGED = 'changed.lte.color-mode';

export function initializeDashboardCharts(
  host: HTMLElement,
  specs: DashboardChartSpec[],
): () => void {
  const Chart = window.Chart;
  if (!Chart) {
    throw new Error('Chart.js is not available. Check the Chart.js script in index.html.');
  }

  let charts: DashboardChartInstance[] = [];

  const renderCharts = (): void => {
    charts.forEach((chart) => chart.destroy());

    const styles = getComputedStyle(document.documentElement);
    const textColor = styles.getPropertyValue('--bs-body-color').trim() || '#6c757d';
    const gridColor = styles.getPropertyValue('--bs-border-color-translucent').trim() || '#dee2e6';

    charts = specs.map((spec) => {
      const canvas = host.querySelector<HTMLCanvasElement>(`#${spec.id}`);
      if (!canvas) {
        throw new Error(`Dashboard chart canvas "${spec.id}" was not found.`);
      }

      const options: DashboardChartConfiguration['options'] = {
        responsive: true,
        maintainAspectRatio: false,
        color: textColor,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            display: spec.legend ?? true,
            labels: { color: textColor },
          },
          tooltip: {
            enabled: true,
            mode: 'index',
            intersect: false,
            backgroundColor: 'rgba(52, 58, 64, 0.95)',
            titleColor: '#f8f9fa',
            bodyColor: '#f8f9fa',
            borderColor: 'rgba(255, 255, 255, 0.15)',
            borderWidth: 1,
            padding: 10,
            displayColors: true,
            usePointStyle: true,
          },
        },
      };

      if (spec.axes !== false) {
        options.scales = {
          x: {
            ticks: { color: textColor },
            grid: { color: gridColor },
          },
          y: {
            beginAtZero: true,
            ticks: { color: textColor },
            grid: { color: gridColor },
          },
        };
      }

      return new Chart(canvas, {
        type: spec.type,
        data: { labels: spec.labels, datasets: spec.datasets },
        options,
      });
    });
  };

  const onColorModeChanged = (): void => renderCharts();
  const onSystemColorSchemeChanged = (): void => renderCharts();

  renderCharts();
  document.addEventListener(COLOR_MODE_CHANGED, onColorModeChanged);
  const colorScheme = window.matchMedia('(prefers-color-scheme: dark)');
  colorScheme.addEventListener('change', onSystemColorSchemeChanged);

  return () => {
    document.removeEventListener(COLOR_MODE_CHANGED, onColorModeChanged);
    colorScheme.removeEventListener('change', onSystemColorSchemeChanged);
    charts.forEach((chart) => chart.destroy());
    charts = [];
  };
}
