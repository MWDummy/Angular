import { AfterViewInit, Component, ElementRef, OnDestroy } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Header } from '../header/header';
import { Sidebar } from '../sidebar/sidebar';
import { Footer } from '../footer/footer';
import { DashboardChartSpec, initializeDashboardCharts } from '../dashboard-chart';

const dashboardCharts: DashboardChartSpec[] = [
  {
    id: 'visitors-chart',
    type: 'line',
    labels: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    legend: false,
    datasets: [
      {
        label: 'This Week',
        data: [65, 59, 80, 81, 56, 55, 70],
        borderColor: '#0d6efd',
        backgroundColor: 'rgba(13, 110, 253, 0.14)',
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 5,
      },
      {
        label: 'Last Week',
        data: [45, 70, 55, 68, 47, 62, 58],
        borderColor: '#adb5bd',
        backgroundColor: 'rgba(173, 181, 189, 0.12)',
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 5,
      },
    ],
  },
  {
    id: 'sales-chart',
    type: 'bar',
    labels: ['February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October'],
    legend: false,
    datasets: [
      {
        label: 'Net Profit',
        data: [12, 19, 15, 17, 14, 22, 18, 24, 21],
        backgroundColor: '#0d6efd',
      },
      {
        label: 'Revenue',
        data: [18, 15, 22, 20, 26, 19, 24, 22, 28],
        backgroundColor: '#20c997',
      },
      {
        label: 'Free Cash Flow',
        data: [9, 12, 11, 15, 12, 17, 14, 18, 16],
        backgroundColor: '#ffc107',
      },
    ],
  },
];

@Component({
  imports: [RouterModule, Header, Sidebar, Footer],
  selector: 'app-dashboard3',
  styleUrl: './dashboard3.css',
  templateUrl: './dashboard3.html',
})
export class Dashboard3 implements AfterViewInit, OnDestroy {
  private disposeCharts?: () => void;

  constructor(private readonly elementRef: ElementRef<HTMLElement>) {}

  ngAfterViewInit(): void {
    this.disposeCharts = initializeDashboardCharts(this.elementRef.nativeElement, dashboardCharts);
  }

  ngOnDestroy(): void {
    this.disposeCharts?.();
  }
}