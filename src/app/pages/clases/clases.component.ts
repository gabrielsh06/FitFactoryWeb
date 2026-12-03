import { Component, signal, computed, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { ClasesService } from '../../core/services/clases.service';
import { ReservasService } from '../../core/services/reservas.service';
import { ClaseAdmin, ClaseFormData, EntrenadorOption } from '../../core/models/clases.models';
import {
  ClaseNoShowResumen,
  ClienteNoShowDetalleDTO,
  formatearProbNoshow
} from '../../core/models/reservas.models';

@Component({
  selector: 'app-clases-page',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, BadgeComponent],
  templateUrl: './clases.component.html',
  styleUrls: ['./clases.component.css']
})
export class ClasesPageComponent implements OnInit {
  private readonly clasesService = inject(ClasesService);
  private readonly reservasService = inject(ReservasService);
  private readonly fb = inject(FormBuilder);

  // Estados Reactivos Principales (Signals)
  readonly clases = signal<ClaseAdmin[]>([]);
  readonly resumenesNoShow = signal<Map<number, ClaseNoShowResumen>>(new Map());
  readonly detalleClase = signal<ClaseAdmin | null>(null);
  readonly detalleClientes = signal<ClienteNoShowDetalleDTO[]>([]);
  readonly loadingDetalle = signal<boolean>(false);
  readonly errorDetalle = signal<string | null>(null);
  readonly entrenadores = signal<EntrenadorOption[]>([]);
  readonly loading = signal<boolean>(false);
  readonly saving = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  // Paginación (Signals)
  readonly currentPage = signal<number>(0);
  readonly pageSize = signal<number>(10);
  readonly totalElements = signal<number>(0);
  readonly totalPages = signal<number>(0);

  // Vista (Cards vs Tabla)
  readonly viewMode = signal<'CARDS' | 'TABLE'>('CARDS');

  // Filtros (Signals)
  readonly searchQuery = signal<string>('');
  readonly filterCategoria = signal<string>('TODAS');
  readonly filterEstado = signal<string>('TODOS');

  // Modal de Creación / Edición (Signals)
  readonly modalOpen = signal<boolean>(false);
  readonly editingClaseId = signal<number | null>(null);

  // Modal de Confirmación de Cancelación
  readonly deleteModalOpen = signal<boolean>(false);
  readonly claseToDelete = signal<ClaseAdmin | null>(null);

  // Formulario Reactivo
  claseForm: FormGroup = this.fb.group({
    titulo: ['', [Validators.required, Validators.minLength(3)]],
    categoria: ['Funcional', Validators.required],
    entrenadorId: [null, Validators.required],
    sala: ['Sala A', Validators.required],
    fecha: ['', Validators.required],
    horaInicio: ['', Validators.required],
    horaFin: ['', Validators.required],
    cuposTotales: [20, [Validators.required, Validators.min(1), Validators.max(100)]]
  });

  // Clases filtradas computadas reactivamente
  readonly filteredClases = computed(() => {
    let list = this.clases();
    const query = this.searchQuery().trim().toLowerCase();
    const cat = this.filterCategoria();
    const estado = this.filterEstado();

    if (query) {
      list = list.filter(c =>
        c.titulo.toLowerCase().includes(query) ||
        c.categoria.toLowerCase().includes(query) ||
        (c.nombreEntrenador && c.nombreEntrenador.toLowerCase().includes(query)) ||
        (c.sala && c.sala.toLowerCase().includes(query))
      );
    }

    if (cat !== 'TODAS') {
      list = list.filter(c => c.categoria === cat);
    }

    if (estado !== 'TODOS') {
      list = list.filter(c => c.estado === estado);
    }

    return list;
  });

  // Métricas rápidas calculadas
  readonly clasesHoy = computed(() => {
    const hoyStr = new Date().toISOString().split('T')[0];
    return this.clases().filter(c => c.fechaHoraInicio && c.fechaHoraInicio.startsWith(hoyStr)).length;
  });

  readonly tasaOcupacionPromedio = computed(() => {
    const list = this.clases();
    if (list.length === 0) return 0;
    const totalOcupados = list.reduce((acc, c) => acc + (c.cuposOcupados || 0), 0);
    const totalTotales = list.reduce((acc, c) => acc + (c.cuposTotales || 0), 0);
    return totalTotales > 0 ? Math.round((totalOcupados / totalTotales) * 100) : 0;
  });

  readonly cuposTotalesDisponibles = computed(() => {
    return this.clases().reduce((acc, c) => acc + (c.cuposDisponibles || 0), 0);
  });

  readonly promedioNoShowDetalle = computed(() => {
    const probabilidades = this.detalleClientes()
      .map((cliente) => cliente.probNoshow)
      .filter((probabilidad): probabilidad is number => probabilidad !== null);

    if (probabilidades.length === 0) return 'Sin datos';

    const promedio = probabilidades.reduce((total, probabilidad) => total + probabilidad, 0)
      / probabilidades.length;
    return formatearProbNoshow(promedio);
  });

  readonly formatearProbNoshow = formatearProbNoshow;

  ngOnInit(): void {
    this.cargarClases();
    this.cargarEntrenadores();
  }

  cargarClases(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.clasesService.getClases(this.currentPage(), this.pageSize(), 'fechaHoraInicio,asc').subscribe({
      next: (res) => {
        this.clases.set(res.content || []);
        this.totalElements.set(res.totalElements || 0);
        this.totalPages.set(res.totalPages || 0);
        this.loading.set(false);
        // Trae el resumen de riesgo no-show de cada clase listada (panel ADMIN).
        this.cargarResumenesNoShow(this.clases().map((c) => c.id));
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set('Error al cargar la programación de clases desde el servidor.');
      }
    });
  }

  /**
   * Consulta GET /api/clases/{claseId}/resumen-no-show para cada clase de la página actual.
   * Los resultados se cachean por ID de clase para evitar peticiones repetidas.
   */
  cargarResumenesNoShow(claseIds: number[]): void {
    const idsSinCargar = claseIds.filter((id) => !this.resumenesNoShow().has(id));

    for (const id of idsSinCargar) {
      this.reservasService.getResumenNoShow(id).subscribe({
        next: (resumen) => {
          if (resumen) {
            this.resumenesNoShow.update((map) => new Map(map).set(id, resumen));
          }
        },
        // Una clase individual no debe romper la carga del listado.
        error: () => {}
      });
    }
  }

  /**
   * Retorna el resumen de no-show de una clase si ya se consultó.
   */
  getResumenNoShow(claseId: number): ClaseNoShowResumen | undefined {
    return this.resumenesNoShow().get(claseId);
  }

  abrirDetalleClase(clase: ClaseAdmin): void {
    this.detalleClase.set(clase);
    this.detalleClientes.set([]);
    this.errorDetalle.set(null);
    this.cargarDetalleClientes(clase);

    if (!this.getResumenNoShow(clase.id)) {
      this.reservasService.getResumenNoShow(clase.id).subscribe({
        next: (resumen) => {
          if (resumen) {
            this.resumenesNoShow.update((map) => new Map(map).set(clase.id, resumen));
          }
        }
      });
    }
  }

  cargarDetalleClientes(clase: ClaseAdmin): void {
    this.loadingDetalle.set(true);
    this.errorDetalle.set(null);

    this.reservasService.getClientesNoShow(clase.id).subscribe({
      next: (clientes) => {
        this.detalleClientes.set(clientes);
        this.loadingDetalle.set(false);
      },
      error: (err) => {
        this.loadingDetalle.set(false);
        if (err.status === 403) {
          this.errorDetalle.set('No tienes permisos de administrador para ver estos datos.');
        } else if (err.status === 401) {
          this.errorDetalle.set('Tu sesión ha expirado. Inicia sesión nuevamente.');
        } else {
          this.errorDetalle.set('No se pudieron cargar los clientes de esta clase.');
        }
      }
    });
  }

  cerrarDetalleClase(): void {
    this.detalleClase.set(null);
    this.detalleClientes.set([]);
    this.errorDetalle.set(null);
  }

  cargarEntrenadores(): void {
    this.clasesService.getEntrenadores().subscribe({
      next: (data) => {
        this.entrenadores.set(data);
        const entrenadorActual = Number(this.claseForm.get('entrenadorId')?.value);
        if (!data.some((entrenador) => entrenador.id === entrenadorActual)) {
          this.claseForm.patchValue({ entrenadorId: data[0]?.id ?? null });
        }
      },
      error: () => this.errorMessage.set('No se pudieron cargar los entrenadores.')
    });
  }

  // Paginación
  cambiarPagina(nuevaPagina: number): void {
    if (nuevaPagina >= 0 && nuevaPagina < this.totalPages() && nuevaPagina !== this.currentPage()) {
      this.currentPage.set(nuevaPagina);
      this.cargarClases();
    }
  }

  cambiarPageSize(nuevoSize: number): void {
    this.pageSize.set(nuevoSize);
    this.currentPage.set(0);
    this.cargarClases();
  }

  // Modal Formulario Creación / Edición
  abrirModalCrear(): void {
    this.editingClaseId.set(null);
    const hoy = new Date();
    hoy.setDate(hoy.getDate() + 1); // Sugerir mañana
    const fechaDefecto = hoy.toISOString().split('T')[0];

    this.claseForm.reset({
      titulo: '',
      categoria: 'Funcional',
      entrenadorId: this.entrenadores()[0]?.id ?? null,
      sala: 'Sala Principal',
      fecha: fechaDefecto,
      horaInicio: '08:00',
      horaFin: '09:00',
      cuposTotales: 20
    });

    this.modalOpen.set(true);
  }

  abrirModalEditar(clase: ClaseAdmin): void {
    this.editingClaseId.set(clase.id);
    const inicio = new Date(clase.fechaHoraInicio);
    const fin = new Date(clase.fechaHoraFin);

    const fechaStr = inicio.toISOString().split('T')[0];
    const horaIniStr = inicio.toTimeString().substring(0, 5);
    const horaFinStr = fin.toTimeString().substring(0, 5);

    this.claseForm.patchValue({
      titulo: clase.titulo,
      categoria: clase.categoria,
      entrenadorId: clase.entrenadorId ?? this.entrenadores()[0]?.id ?? null,
      sala: clase.sala,
      fecha: fechaStr,
      horaInicio: horaIniStr,
      horaFin: horaFinStr,
      cuposTotales: clase.cuposTotales
    });

    this.modalOpen.set(true);
  }

  cerrarModal(): void {
    this.modalOpen.set(false);
    this.editingClaseId.set(null);
  }

  guardarClase(): void {
    if (this.claseForm.invalid) {
      this.claseForm.markAllAsTouched();
      return;
    }

    const val = this.claseForm.value;
    const fechaHoraInicio = `${val.fecha}T${val.horaInicio}:00`;
    const fechaHoraFin = `${val.fecha}T${val.horaFin}:00`;

    const payload: ClaseFormData = {
      titulo: val.titulo,
      categoria: val.categoria,
      entrenadorId: Number(val.entrenadorId),
      fechaHoraInicio,
      fechaHoraFin,
      sala: val.sala,
      cuposTotales: Number(val.cuposTotales)
    };

    this.saving.set(true);

    if (this.editingClaseId()) {
      // Edición
      const id = this.editingClaseId()!;
      this.clasesService.actualizarClase(id, payload).subscribe({
        next: (claseActualizada) => {
          this.clases.update(list => list.map(c => c.id === id ? { ...c, ...claseActualizada } : c));
          this.mostrarExito('Clase actualizada correctamente.');
          this.saving.set(false);
          this.cerrarModal();
        },
        error: (err) => {
          this.saving.set(false);
          this.errorMessage.set(err.error?.message || 'Error al actualizar la clase.');
        }
      });
    } else {
      // Creación
      this.clasesService.crearClase(payload).subscribe({
        next: (nuevaClase) => {
          this.clases.update(list => [nuevaClase, ...list]);
          this.totalElements.update(n => n + 1);
          this.mostrarExito('¡Nueva clase programada exitosamente!');
          this.saving.set(false);
          this.cerrarModal();
        },
        error: (err) => {
          this.saving.set(false);
          this.errorMessage.set(err.error?.message || 'Error al programar la clase. Verifica las fechas.');
        }
      });
    }
  }

  // Cancelar Clase
  confirmarCancelar(clase: ClaseAdmin, event?: Event): void {
    if (event) event.stopPropagation();
    this.claseToDelete.set(clase);
    this.deleteModalOpen.set(true);
  }

  ejecutarCancelacion(): void {
    const clase = this.claseToDelete();
    if (!clase) return;

    this.saving.set(true);
    this.clasesService.cancelarClase(clase.id).subscribe({
      next: () => {
        this.clases.update(list => list.filter(c => c.id !== clase.id));
        this.totalElements.update(n => Math.max(0, n - 1));
        this.mostrarExito(`La clase "${clase.titulo}" fue eliminada.`);
        this.saving.set(false);
        this.deleteModalOpen.set(false);
        this.claseToDelete.set(null);
      },
      error: (err) => {
        this.saving.set(false);
        this.deleteModalOpen.set(false);
        this.errorMessage.set(err.error?.message || 'No se pudo eliminar la clase.');
      }
    });
  }

  cerrarDeleteModal(): void {
    this.deleteModalOpen.set(false);
    this.claseToDelete.set(null);
  }

  // Helpers de Formato y Badge
  getBadgeVariant(estado?: string): 'activo' | 'inactivo' | 'admin' | 'neutral' {
    if (estado === 'EN_CURSO') return 'activo';
    if (estado === 'PROGRAMADA') return 'admin';
    if (estado === 'FINALIZADA') return 'neutral';
    return 'inactivo';
  }

  getPorcentajeOcupacion(clase: ClaseAdmin): number {
    if (!clase.cuposTotales || clase.cuposTotales === 0) return 0;
    return Math.min(100, Math.round((clase.cuposOcupados / clase.cuposTotales) * 100));
  }

  getBarColorClass(porcentaje: number): string {
    if (porcentaje >= 90) return 'bar-full';
    if (porcentaje >= 60) return 'bar-medium';
    return 'bar-low';
  }

  getBadgeVariantRiesgo(nivel?: string): 'error' | 'admin' | 'exito' | 'neutral' {
    switch (nivel) {
      case 'ALTO':
        return 'error';
      case 'MEDIO':
        return 'admin';
      case 'BAJO':
        return 'exito';
      default:
        return 'neutral';
    }
  }

  private mostrarExito(msg: string): void {
    this.successMessage.set(msg);
    setTimeout(() => {
      this.successMessage.set(null);
    }, 4000);
  }
}
