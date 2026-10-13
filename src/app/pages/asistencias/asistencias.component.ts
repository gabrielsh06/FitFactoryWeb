import { Component, signal, computed, inject, OnInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { AsistenciasService } from '../../core/services/asistencias.service';
import { AsistenciaRegistro, AsistenciasStats, ValidarAccesoResponse } from '../../core/models/asistencias.models';

@Component({
  selector: 'app-asistencias-page',
  standalone: true,
  imports: [CommonModule, FormsModule, BadgeComponent],
  templateUrl: './asistencias.component.html',
  styleUrls: ['./asistencias.component.css']
})
export class AsistenciasPageComponent implements OnInit, OnDestroy {
  private readonly asistenciasService = inject(AsistenciasService);

  @ViewChild('scannerInput') scannerInputElement?: ElementRef<HTMLInputElement>;
  @ViewChild('videoElement') videoElement?: ElementRef<HTMLVideoElement>;

  // Estados Reactivos Principales (Signals)
  readonly asistencias = signal<AsistenciaRegistro[]>([]);
  readonly stats = signal<AsistenciasStats | null>(null);
  readonly loading = signal<boolean>(false);
  readonly loadingStats = signal<boolean>(false);
  readonly scanning = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);

  // Paginación (Signals)
  readonly currentPage = signal<number>(0);
  readonly pageSize = signal<number>(10);
  readonly totalElements = signal<number>(0);
  readonly totalPages = signal<number>(0);

  // Filtros (Signals)
  readonly searchQuery = signal<string>('');
  readonly filterPeriod = signal<'HOY' | 'SEMANA' | 'TODOS'>('HOY');
  readonly filterEstado = signal<'TODOS' | 'PERMITIDO' | 'DENEGADO'>('TODOS');

  // Modal / Check-in Scanner (Signals)
  readonly modalScannerOpen = signal<boolean>(false);
  readonly qrInputText = signal<string>('');
  readonly camaraActiva = signal<boolean>(false);
  readonly scanResult = signal<ValidarAccesoResponse | null>(null);
  readonly scanStatus = signal<'IDLE' | 'SUCCESS' | 'DENIED' | 'PROCESSING'>('IDLE');
  readonly autoCloseCountdown = signal<number>(3);

  private autoCloseTimer: any = null;
  private countdownTimer: any = null;
  private mediaStream: MediaStream | null = null;

  // Filtro en cliente para búsqueda reactiva instantánea
  readonly filteredAsistencias = computed(() => {
    let list = this.asistencias();
    const query = this.searchQuery().trim().toLowerCase();
    const estado = this.filterEstado();

    if (query) {
      list = list.filter(a =>
        a.nombreCompleto.toLowerCase().includes(query) ||
        (a.email && a.email.toLowerCase().includes(query)) ||
        (a.planMembresia && a.planMembresia.toLowerCase().includes(query)) ||
        (a.observacion && a.observacion.toLowerCase().includes(query))
      );
    }

    if (estado !== 'TODOS') {
      const wantPermitido = estado === 'PERMITIDO';
      list = list.filter(a => a.accesoPermitido === wantPermitido);
    }

    return list;
  });

  ngOnInit(): void {
    this.cargarDatos();
  }

  ngOnDestroy(): void {
    this.detenerCamara();
    this.limpiarTimers();
  }

  cargarDatos(): void {
    this.cargarStats();
    this.cargarHistorial();
  }

  cargarStats(): void {
    this.loadingStats.set(true);
    this.asistenciasService.getStats().subscribe({
      next: (data) => {
        this.stats.set(data);
        this.loadingStats.set(false);
      },
      error: () => {
        this.loadingStats.set(false);
      }
    });
  }

  cargarHistorial(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    let desde: string | undefined;
    let hasta: string | undefined;
    const now = new Date();

    if (this.filterPeriod() === 'HOY') {
      desde = now.toISOString().split('T')[0];
      hasta = desde;
    } else if (this.filterPeriod() === 'SEMANA') {
      const unaSemanaAtras = new Date();
      unaSemanaAtras.setDate(now.getDate() - 7);
      desde = unaSemanaAtras.toISOString().split('T')[0];
      hasta = now.toISOString().split('T')[0];
    }

    this.asistenciasService.getHistorial(this.currentPage(), this.pageSize(), desde, hasta).subscribe({
      next: (res) => {
        this.asistencias.set(res.content || []);
        this.totalElements.set(res.totalElements || 0);
        this.totalPages.set(res.totalPages || 0);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(
          err.status === 403
            ? 'Acceso denegado: Se requiere rol de recepción o administración.'
            : 'Error al cargar el historial de accesos.'
        );
      }
    });
  }

  // Paginación
  cambiarPagina(nuevaPagina: number): void {
    if (nuevaPagina >= 0 && nuevaPagina < this.totalPages() && nuevaPagina !== this.currentPage()) {
      this.currentPage.set(nuevaPagina);
      this.cargarHistorial();
    }
  }

  cambiarPeriodo(periodo: 'HOY' | 'SEMANA' | 'TODOS'): void {
    this.filterPeriod.set(periodo);
    this.currentPage.set(0);
    this.cargarHistorial();
  }

  cambiarPageSize(nuevoSize: number): void {
    this.pageSize.set(nuevoSize);
    this.currentPage.set(0);
    this.cargarHistorial();
  }

  // Modal / Check-in Scanner
  abrirModalScanner(): void {
    this.modalScannerOpen.set(true);
    this.scanStatus.set('IDLE');
    this.scanResult.set(null);
    this.qrInputText.set('');

    setTimeout(() => {
      this.scannerInputElement?.nativeElement.focus();
    }, 150);
  }

  cerrarModalScanner(): void {
    this.modalScannerOpen.set(false);
    this.detenerCamara();
    this.limpiarTimers();
    this.scanStatus.set('IDLE');
    this.scanResult.set(null);
  }

  // Procesar escaneo (Enter en input físico o botón)
  procesarEscaneo(): void {
    const raw = this.qrInputText().trim();
    if (!raw) return;

    this.scanStatus.set('PROCESSING');
    this.scanning.set(true);

    this.asistenciasService.registrarAcceso(raw).subscribe({
      next: (res) => {
        this.scanning.set(false);
        this.scanResult.set(res);
        this.scanStatus.set(res.permitido ? 'SUCCESS' : 'DENIED');
        this.qrInputText.set('');

        // Recargar datos en vivo tras escaneo exitoso o registrado
        this.cargarStats();
        this.cargarHistorial();

        // Iniciar cuenta regresiva para auto-cierre tras 3 segundos
        this.iniciarAutoCierre();
      },
      error: (err) => {
        this.scanning.set(false);
        this.scanStatus.set('DENIED');
        this.scanResult.set({
          permitido: false,
          nombre: 'No identificado',
          planMembresia: 'Desconocido',
          mensajeCorto: err.error?.mensaje || 'Error al validar código o usuario no encontrado.'
        });
        this.iniciarAutoCierre();
      }
    });
  }

  // Cámara web
  async toggleCamara(): Promise<void> {
    if (this.camaraActiva()) {
      this.detenerCamara();
    } else {
      await this.iniciarCamara();
    }
  }

  private async iniciarCamara(): Promise<void> {
    try {
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 } }
      });
      this.camaraActiva.set(true);

      setTimeout(() => {
        if (this.videoElement?.nativeElement && this.mediaStream) {
          this.videoElement.nativeElement.srcObject = this.mediaStream;
        }
      }, 100);
    } catch {
      alert('No se pudo acceder a la cámara web. Asegúrate de otorgar permisos o utiliza el lector USB.');
      this.camaraActiva.set(false);
    }
  }

  private detenerCamara(): void {
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(track => track.stop());
      this.mediaStream = null;
    }
    this.camaraActiva.set(false);
  }

  private iniciarAutoCierre(): void {
    this.limpiarTimers();
    this.autoCloseCountdown.set(3);

    this.countdownTimer = setInterval(() => {
      this.autoCloseCountdown.update(v => Math.max(0, v - 1));
    }, 1000);

    this.autoCloseTimer = setTimeout(() => {
      if (this.modalScannerOpen()) {
        this.scanStatus.set('IDLE');
        this.scanResult.set(null);
        setTimeout(() => {
          this.scannerInputElement?.nativeElement.focus();
        }, 100);
      }
    }, 3200);
  }

  private limpiarTimers(): void {
    if (this.autoCloseTimer) clearTimeout(this.autoCloseTimer);
    if (this.countdownTimer) clearInterval(this.countdownTimer);
    this.autoCloseTimer = null;
    this.countdownTimer = null;
  }
}
