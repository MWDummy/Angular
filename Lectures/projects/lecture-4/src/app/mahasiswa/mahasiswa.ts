import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  OnDestroy,
  Renderer2,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Footer } from '../footer/footer';
import { Header } from '../header/header';
import { Sidebar } from '../sidebar/sidebar';

interface MahasiswaRecord {
  NIM: string;
  Nama: string;
  JenisKelamin: string;
  TempatLahir: string;
  TanggalLahir: string;
  TempatTanggalLahir: string;
  JP: string;
  Alamat: string;
  StatusNikah: string;
  TahunMasuk: string;
}

interface CollapsedColumn {
  title: string;
  value: unknown;
}

interface TabulatorCell {
  getValue(): unknown;
}

interface TabulatorColumnDefinition {
  title?: string;
  field?: keyof MahasiswaRecord;
  formatter?: 'responsiveCollapse' | ((cell: TabulatorCell) => string | HTMLElement);
  width?: number;
  widthGrow?: number;
  minWidth?: number;
  responsive?: number;
  hozAlign?: 'center';
  resizable?: boolean;
  headerSort?: boolean;
  visible?: boolean;
}

interface TabulatorOptions {
  data: MahasiswaRecord[];
  layout: 'fitColumns';
  responsiveLayout: 'collapse';
  responsiveLayoutCollapseStartOpen: boolean;
  responsiveLayoutCollapseFormatter: (data: CollapsedColumn[]) => HTMLElement;
  pagination: 'local';
  paginationSize: number;
  paginationSizeSelector: number[];
  columns: TabulatorColumnDefinition[];
}

interface TabulatorTable {
  replaceData(data: MahasiswaRecord[]): Promise<void>;
  destroy(): void;
  setFilter(filter: (data: any) => boolean): void;
  clearFilter(): void;
  redraw(fullRender?: boolean): void;
}

interface BootstrapModal {
  show(): void;
  hide(): void;
}

declare global {
  interface Window {
    Tabulator?: new (selector: string, options: TabulatorOptions) => TabulatorTable;
    bootstrap?: {
      Modal: {
        getOrCreateInstance(element: Element): BootstrapModal;
      };
    };
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

@Component({
  imports: [Header, Sidebar, Footer],
  selector: 'app-mahasiswa',
  styleUrl: './mahasiswa.css',
  templateUrl: './mahasiswa.html',
})
export class Mahasiswa implements AfterViewInit, OnDestroy {
  readonly errorMessage = signal('');
  readonly isLoading = signal(true);
  readonly emptyMessage = signal('');

  private readonly apiUrl = '/api/011100862';
  private table1?: TabulatorTable;
  private sidebarWasCollapsed = false;

  constructor(
    private readonly http: HttpClient,
    private readonly renderer: Renderer2,
    private readonly elementRef: ElementRef<HTMLElement>,
    private readonly destroyRef: DestroyRef,
  ) {}

  ngAfterViewInit(): void {
    this.sidebarWasCollapsed = document.body.classList.contains('sidebar-collapse');
    this.renderer.removeClass(document.body, 'sidebar-open');
    this.renderer.addClass(document.body, 'sidebar-collapse');
    this.bindMahasiswa();
  }

  ngOnDestroy(): void {
    this.table1?.destroy();
    if (!this.sidebarWasCollapsed) {
      this.renderer.removeClass(document.body, 'sidebar-collapse');
    }
  }

  postRecord(): void {
    const alamat = this.elementRef.nativeElement.querySelector<HTMLInputElement>('#alamatText')?.value.trim() ?? '';
    const jenisKelamin = this.elementRef.nativeElement.querySelector<HTMLSelectElement>('#jenisKelaminSelect')?.value.trim() ?? '';
    const jp = this.elementRef.nativeElement.querySelector<HTMLSelectElement>('#jpSelect')?.value.trim() ?? '';
    const nama = this.elementRef.nativeElement.querySelector<HTMLInputElement>('#namaText')?.value.trim() ?? '';
    const nim = this.elementRef.nativeElement.querySelector<HTMLInputElement>('#nimText')?.value.trim() ?? '';
    const statusNikah = this.elementRef.nativeElement.querySelector<HTMLSelectElement>('#statusNikahSelect')?.value.trim() ?? '';
    const tahunMasuk = this.elementRef.nativeElement.querySelector<HTMLInputElement>('#tahunMasukText')?.value.trim() ?? '';
    const tanggalLahir = this.elementRef.nativeElement.querySelector<HTMLInputElement>('#tanggalLahirText')?.value.trim() ?? '';
    const tempatLahir = this.elementRef.nativeElement.querySelector<HTMLInputElement>('#tempatLahirText')?.value.trim() ?? '';

    if (nim.length == 0) {
      window.alert('NIM belum diisi!');
      return;
    }

    if (nama.length == 0) {
      window.alert('Nama belum diisi!');
      return;
    }

    if (tempatLahir.length == 0) {
      window.alert('Tempat lahir belum diisi!');
      return;
    }

    if (tanggalLahir.length == 0) {
      window.alert('Tanggal lahir belum diisi!');
      return;
    }

    if (alamat.length == 0) {
      window.alert('Alamat belum diisi!');
      return;
    }

    if (tahunMasuk.length == 0) {
      window.alert('Tahun masuk belum diisi!');
      return;
    }

    const data = new HttpParams()
      .set('alamat', alamat)
      .set('jenisKelamin', jenisKelamin)
      .set('jp', jp)
      .set('nama', nama)
      .set('nim', nim)
      .set('statusPernikahan', statusNikah)
      .set('tahunMasuk', tahunMasuk)
      .set('tanggalLahir', tanggalLahir)
      .set('tempatLahir', tempatLahir);

    this.http
      .get<unknown>(`${this.apiUrl}/tambahMahasiswa.php`, { params: data })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          if (!isRecord(response) || !('status' in response) || !('message' in response)) {
            this.showError('Respons tambah mahasiswa tidak memiliki status dan message.', response);
            return;
          }

          window.alert(`${String(response['status'])} -> ${String(response['message'])}`);
          this.elementRef.nativeElement.querySelector<HTMLFormElement>('#mahasiswaForm')?.reset();
          this.bindMahasiswa();

          const modalElement = this.elementRef.nativeElement.querySelector('#tambahModal');
          const modal = modalElement && window.bootstrap?.Modal.getOrCreateInstance(modalElement);
          if (modal) {
            modal.hide();
          }
        },
        error: (error: unknown) => this.showError('Gagal menambahkan data mahasiswa.', error),
      });
  }

  private bindMahasiswa(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.emptyMessage.set('');

    const Tabulator = window.Tabulator;
    if (!Tabulator) {
      this.isLoading.set(false);
      this.showError('Tabulator tidak tersedia. Periksa script Tabulator di index.html.');
      return;
    }

    const isMobile = window.innerWidth < 768;

    this.http
      .get<unknown>(`${this.apiUrl}/tampilMahasiswa.php`)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          let formattedData: MahasiswaRecord[];
          try {
            formattedData = this.formatMahasiswa(response);
          } catch (error: unknown) {
            this.isLoading.set(false);
            this.showError('Respons data mahasiswa tidak valid.', error);
            return;
          }

          this.isLoading.set(false);
          this.errorMessage.set('');
          this.emptyMessage.set(
            formattedData.length === 0 ? 'API berhasil dihubungi, tetapi belum ada data mahasiswa.' : '',
          );
          if (!this.table1) {
            try {
              this.table1 = new Tabulator(
                '#tabulator-mahasiswa',
                this.createTableOptions(formattedData, isMobile),
              );
              // Deferred redraw agar fitColumns menghitung ulang lebar kolom
              // setelah ukuran container final (post sidebar-collapse).
              setTimeout(() => {
                this.table1?.redraw(true);
              }, 0);
              const searchInput = document.getElementById(
                'searchMahasiswa',
              ) as HTMLInputElement | null;
              if (searchInput) {
                const searchFields = [
                  'NIM',
                  'Nama',
                  'JenisKelamin',
                  'TempatTanggalLahir',
                  'JP',
                  'Alamat',
                  'StatusNikah',
                  'TahunMasuk',
                ];
                searchInput.addEventListener('input', (e) => {
                  const q = (e.target as HTMLInputElement).value.toLowerCase();
                  this.table1?.setFilter((data) =>
                    searchFields.some(
                      (field) =>
                        String(data[field] ?? '').toLowerCase().includes(q),
                    ),
                  );
                });
              }
            } catch (error: unknown) {
              this.showError('Gagal menampilkan tabel mahasiswa.', error);
            }
          } else {
            void this.table1
              .replaceData(formattedData)
              .catch((error: unknown) => this.showError('Gagal memperbarui tabel mahasiswa.', error));
          }
        },
        error: (error: unknown) => {
          this.isLoading.set(false);
          const reason =
            error instanceof HttpErrorResponse
              ? error.status === 0
                ? 'Periksa koneksi internet atau konfigurasi CORS server.'
                : `Server mengembalikan HTTP ${error.status}.`
              : 'Periksa koneksi internet.';
          this.showError(`Gagal memuat data mahasiswa dari API. ${reason}`, error);
        },
      });
  }

  private formatMahasiswa(response: unknown): MahasiswaRecord[] {
    if (!Array.isArray(response)) {
      throw new Error('Expected the mahasiswa endpoint to return an array.');
    }

    return response.map((item, index) => {
      if (!isRecord(item)) {
        throw new Error(`Mahasiswa item ${index} is not an object.`);
      }

      const getField = (field: string): string => String(item[field] ?? '');
      const tempatLahir = getField('TempatLahir');
      const tanggalLahir = getField('TanggalLahir');

      return {
        NIM: getField('NIM'),
        Nama: getField('Nama'),
        JenisKelamin: getField('JenisKelamin'),
        TempatLahir: tempatLahir,
        TanggalLahir: tanggalLahir,
        TempatTanggalLahir: [tempatLahir, tanggalLahir].filter(Boolean).join(', '),
        JP: getField('JP'),
        Alamat: getField('Alamat'),
        StatusNikah: getField('StatusNikah'),
        TahunMasuk: getField('TahunMasuk'),
      };
    });
  }

  private createTableOptions(data: MahasiswaRecord[], isMobile: boolean): TabulatorOptions {
    return {
      data,
      layout: 'fitColumns',
      responsiveLayout: 'collapse',
      responsiveLayoutCollapseStartOpen: false,
      responsiveLayoutCollapseFormatter: (columns) => this.createCollapsedDetails(columns),
      pagination: 'local',
      paginationSize: 10,
      paginationSizeSelector: [10, 25, 50, 100],
      columns: [
        {
          formatter: 'responsiveCollapse',
          width: 35,
          minWidth: 35,
          hozAlign: 'center',
          resizable: false,
          headerSort: false,
          visible: isMobile,
        },
        {
          title: 'NIM',
          field: 'NIM',
          widthGrow: 1,
          minWidth: 120,
          responsive: 0,
        },
        {
          title: 'Nama',
          field: 'Nama',
          widthGrow: 2,
          minWidth: 130,
          responsive: 1,
        },
        {
          title: 'Jenis Kelamin',
          field: 'JenisKelamin',
          widthGrow: 1,
          minWidth: 110,
          responsive: 1,
          formatter: (cell) => this.formatGender(cell.getValue()),
        },
        {
          title: 'Tempat, Tgl Lahir',
          field: 'TempatTanggalLahir',
          widthGrow: 2,
          minWidth: 160,
          responsive: 1,
        },
        {
          title: 'JP',
          field: 'JP',
          widthGrow: 1,
          minWidth: 50,
          responsive: 1,
        },
        {
          title: 'Alamat',
          field: 'Alamat',
          widthGrow: 1,
          minWidth: 150,
          responsive: 1,
        },
        {
          title: 'Status',
          field: 'StatusNikah',
          widthGrow: 1.5,
          minWidth: 125,
          responsive: 1,
        },
        {
          title: 'Tahun Masuk',
          field: 'TahunMasuk',
          widthGrow: 1.5,
          minWidth: 110,
          responsive: 1,
        },
      ],
    };
  }

  private stripHtml(html: string): string {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent ?? tmp.innerText ?? '';
  }

  private createCollapsedDetails(columns: CollapsedColumn[]): HTMLElement {
    const table = document.createElement('table');
    table.className = 'table table-sm table-borderless mb-0 ms-3';

    columns.forEach((column) => {
      const row = table.insertRow();
      const titleCell = row.insertCell();
      titleCell.className = 'fw-bold';
      titleCell.style.width = '140px';
      titleCell.textContent = column.title;

      const valueCell = row.insertCell();
      valueCell.textContent = this.stripHtml(String(column.value ?? ''));
    });

    return table;
  }

  private formatGender(value: unknown): string {
    const isFemale = String(value ?? '').toLowerCase() === 'perempuan';
    const iconClass = isFemale
      ? 'bi bi-gender-female text-danger'
      : 'bi bi-gender-male text-primary';
    const label = isFemale ? 'Perempuan' : 'Laki-laki';
    return `<i class="${iconClass}" aria-hidden="true"></i> ${label}`;
  }

  private showError(message: string, error?: unknown): void {
    this.errorMessage.set(message);
    console.error(message, error);
  }
}
