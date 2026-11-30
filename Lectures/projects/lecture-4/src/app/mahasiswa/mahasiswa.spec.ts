import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Mahasiswa } from './mahasiswa';

describe('Mahasiswa', () => {
  type TabulatorOptions = ConstructorParameters<NonNullable<typeof window.Tabulator>>[1];
  const originalTabulator = window.Tabulator;

  let component: Mahasiswa;
  let fixture: ComponentFixture<Mahasiswa>;
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    window.Tabulator = class {
      constructor(_selector: string, _options: TabulatorOptions) {}

      replaceData(): Promise<void> {
        return Promise.resolve();
      }

      destroy(): void {}

      setFilter(): void {}

      clearFilter(): void {}

      redraw(): void {}
    };

    await TestBed.configureTestingModule({
      imports: [Mahasiswa],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpTestingController = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Mahasiswa);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    httpTestingController.verify();
    window.Tabulator = originalTabulator;
  });

  it('should create', () => {
    fixture.detectChanges();
    httpTestingController
      .expectOne('https://stmikpontianak.cloud/011100862/tampilMahasiswa.php')
      .flush([]);
    expect(component).toBeTruthy();
  });
});
