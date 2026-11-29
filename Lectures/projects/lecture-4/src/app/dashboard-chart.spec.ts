import {
  DashboardChartConfiguration,
  DashboardChartInstance,
  initializeDashboardCharts,
} from './dashboard-chart';

describe('initializeDashboardCharts', () => {
  const originalChart = window.Chart;
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    window.Chart = originalChart;
    window.matchMedia = originalMatchMedia;
    document.body.replaceChildren();
  });

  it('creates charts, refreshes them on color-mode changes, and cleans them up', () => {
    window.matchMedia = () =>
      ({
        matches: false,
        media: '(prefers-color-scheme: dark)',
        onchange: null,
        addListener: () => undefined,
        removeListener: () => undefined,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        dispatchEvent: () => true,
      }) as MediaQueryList;

    const instances: {
      destroyed: boolean;
      config: DashboardChartConfiguration;
    }[] = [];
    class MockChart implements DashboardChartInstance {
      destroyed = false;

      constructor(
        _canvas: HTMLCanvasElement,
        readonly config: DashboardChartConfiguration,
      ) {
        instances.push(this);
      }

      destroy(): void {
        this.destroyed = true;
      }
    }

    window.Chart = MockChart;
    const host = document.createElement('div');
    host.innerHTML = '<canvas id="sales"></canvas>';
    document.body.append(host);

    const dispose = initializeDashboardCharts(host, [
      {
        id: 'sales',
        type: 'line',
        labels: ['Jan', 'Feb'],
        datasets: [{ data: [1, 2] }],
      },
    ]);

    expect(instances).toHaveLength(1);
    expect(instances[0].config.options.interaction).toEqual({ mode: 'index', intersect: false });
    expect(instances[0].config.options.plugins.tooltip.enabled).toBe(true);
    document.dispatchEvent(new Event('changed.lte.color-mode'));
    expect(instances).toHaveLength(2);
    expect(instances[0].destroyed).toBe(true);

    dispose();
    expect(instances[1].destroyed).toBe(true);
    document.dispatchEvent(new Event('changed.lte.color-mode'));
    expect(instances).toHaveLength(2);
  });
});
