import { AfterViewInit, Component, ElementRef, OnDestroy } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Header } from '../header/header';
import { Sidebar } from '../sidebar/sidebar';
import { Footer } from '../footer/footer';
import { DashboardChartSpec, initializeDashboardCharts } from '../dashboard-chart';

const dashboardCharts: DashboardChartSpec[] = [
  {
    id: 'revenue-chart',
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
  {
    id: 'sparkline-1',
    type: 'line',
    labels: ['', '', '', '', '', '', ''],
    axes: false,
    legend: false,
    datasets: [{ data: [12, 19, 14, 22, 18, 26, 21], borderColor: '#0d6efd', pointRadius: 0, tension: 0.4 }],
  },
  {
    id: 'sparkline-2',
    type: 'line',
    labels: ['', '', '', '', '', '', ''],
    axes: false,
    legend: false,
    datasets: [{ data: [18, 14, 20, 16, 23, 19, 25], borderColor: '#20c997', pointRadius: 0, tension: 0.4 }],
  },
  {
    id: 'sparkline-3',
    type: 'line',
    labels: ['', '', '', '', '', '', ''],
    axes: false,
    legend: false,
    datasets: [{ data: [10, 17, 13, 21, 16, 24, 20], borderColor: '#ffc107', pointRadius: 0, tension: 0.4 }],
  },
];

@Component({
  imports: [RouterModule, Header, Sidebar, Footer],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard implements AfterViewInit, OnDestroy {
  private disposeCharts?: () => void;

  constructor(private readonly elementRef: ElementRef<HTMLElement>) {}

  ngAfterViewInit(): void {
    this.disposeCharts = initializeDashboardCharts(this.elementRef.nativeElement, dashboardCharts);
  }

  ngOnDestroy(): void {
    this.disposeCharts?.();
  }
}