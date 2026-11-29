import { AfterViewInit, Component, ElementRef, OnDestroy } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Header } from '../header/header';
import { Sidebar } from '../sidebar/sidebar';
import { Footer } from '../footer/footer';
import { DashboardChartSpec, initializeDashboardCharts } from '../dashboard-chart';

const tableSparklines: DashboardChartSpec[] = [
  [12, 19, 14, 22, 18, 26, 21],
  [18, 14, 20, 16, 23, 19, 25],
  [10, 17, 13, 21, 16, 24, 20],
  [22, 16, 24, 18, 27, 21, 29],
  [15, 23, 18, 26, 20, 28, 22],
  [20, 15, 22, 17, 25, 19, 27],
  [11, 18, 14, 23, 17, 25, 20],
].map((data, index) => ({
  id: `table-sparkline-${index + 1}`,
  type: 'line',
  labels: ['', '', '', '', '', '', ''],
  axes: false,
  legend: false,
  datasets: [
    {
      data,
      borderColor: ['#0d6efd', '#20c997', '#ffc107', '#dc3545', '#6610f2', '#0dcaf0', '#fd7e14'][index],
      pointRadius: 0,
      tension: 0.4,
    },
  ],
}));

const dashboardCharts: DashboardChartSpec[] = [
  {
    id: 'sales-chart',
    type: 'line',
    labels: ["Jan '23", "Feb '23", "Mar '23", "Apr '23", "May '23", "Jun '23", "Jul '23"],
    legend: false,
    datasets: [
      {
        label: 'Digital Goods',
        data: [28, 48, 40, 19, 86, 27, 90],
        borderColor: '#0d6efd',
        backgroundColor: 'rgba(13, 110, 253, 0.16)',
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 5,
      },
      {
        label: 'Electronics',
        data: [65, 59, 80, 81, 56, 55, 40],
        borderColor: '#20c997',
        backgroundColor: 'rgba(32, 201, 151, 0.16)',
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 5,
      },
    ],
  },
  ...tableSparklines,
  {
    id: 'pie-chart',
    type: 'doughnut',
    labels: ['Chrome', 'IE', 'FireFox', 'Safari', 'Opera', 'Other'],
    axes: false,
    datasets: [
      {
        data: [35, 18, 15, 12, 10, 10],
        backgroundColor: ['#0d6efd', '#dc3545', '#ffc107', '#20c997', '#6610f2', '#6c757d'],
      },
    ],
  },
];

@Component({
  imports: [RouterModule, Header, Sidebar, Footer],
  selector: 'app-dashboard2',
  styleUrl: './dashboard2.css',
  templateUrl: './dashboard2.html',
})
export class Dashboard2 implements AfterViewInit, OnDestroy {
  private disposeCharts?: () => void;

  constructor(private readonly elementRef: ElementRef<HTMLElement>) {}

  ngAfterViewInit(): void {
    this.disposeCharts = initializeDashboardCharts(this.elementRef.nativeElement, dashboardCharts);
  }

  ngOnDestroy(): void {
    this.disposeCharts?.();
  }
}