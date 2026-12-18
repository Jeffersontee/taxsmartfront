import { Component, OnInit, inject, signal, computed, effect, untracked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonProgressBar,
  IonIcon,
  IonBadge,
  IonSpinner,
  IonSelect,
  IonSelectOption,
  IonModal,
  IonButtons,
  IonSearchbar,
  IonTextarea,
  AlertController,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  folderOpenOutline,
  cloudUploadOutline,
  documentTextOutline,
  checkmarkCircleOutline,
  warningOutline,
  closeCircleOutline,
  lockClosedOutline,
  eyeOutline,
  trashOutline,
  filterOutline,
  closeOutline,
  businessOutline,
  calendarOutline,
  documentOutline,
  timeOutline,
  downloadOutline,
  checkboxOutline,
  squareOutline,
  addOutline,
  searchOutline,
  attachOutline,
  refreshOutline,
  layersOutline,
  linkOutline,
} from 'ionicons/icons';
import { DocumentService, IDocumentItem } from '../../../services/document/document.service';
import { CompanyService } from '../../../services/company/company.service';
import { TaskService } from '../../../services/task/task.service';
import { AuthService } from '../../../services/auth/auth.service';
import { UserRole, SystemModule } from '../../../models/user.model';
import { ITask } from '../../../models/task.model';
import { environment } from '../../../../environments/environment';
import { Strings } from '../../../enum/strings';

@Component({
  selector: 'app-admin-documents',
  templateUrl: './admin-documents.component.html',
  styleUrls: ['./admin-documents.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonProgressBar,
    IonIcon,
    IonBadge,
    IonSpinner,
    IonSelect,
    IonSelectOption,
    IonModal,
    IonButtons,
    IonSearchbar,
    IonTextarea,
  ],
})
export class AdminDocumentsComponent implements OnInit {
  documentService = inject(DocumentService);
  companyService = inject(CompanyService);
  taskService = inject(TaskService);
  authService = inject(AuthService);
  router = inject(Router);
  private toastCtrl = inject(ToastController);
  private alertCtrl = inject(AlertController);

  private readonly baseUrl = environment.apiBaseUrl || Strings.API_BASE_URL;

  companies = this.companyService.companies;
  tasks = this.taskService.tasks;
  documents = this.documentService.documents;
  isLoading = this.documentService.isLoading;
  isUploading = this.documentService.isUploading;

  // Filtros da Barra Superior (Estilo Gestta)
  selectedCompanyId = signal<string>('');
  selectedTaskId = signal<string>('');
  selectedCompetence = signal<string>('10/2026');
  useCompetenceFilter = signal<boolean>(true);
  startDate = signal<string>('');
  endDate = signal<string>('');
  selectedDocType = signal<string>('');
  selectedDepartment = signal<string>('');
  searchTerm = signal<string>('');
  selectedStage = signal<string>('');

  // Seleção Múltipla para Download em Lote
  selectedDocIds = signal<Set<string>>(new Set<string>());

  // Toggle do Card de Upload / Novo Documento
  isUploadCardOpen = signal<boolean>(false);
  allowLooseDocumentUpload = signal<boolean>(true);

  // Upload
  uploadCompanyId = signal<string>('');
  uploadAttachedTo = signal<'Tarefa' | 'Avulso'>('Tarefa');
  uploadTaskId = signal<string>('');
  selectedFile = signal<File | null>(null);
  selectedFiles = signal<File[]>([]);
  previewDetails = signal<any[]>([]);
  uploadProgress = signal<number>(0);
  uploadModule = signal<string>('FISCAL');
  uploadDocType = signal<string>('NFE_XML');
  isDragging = signal<boolean>(false);

  // Modal de Impedimento
  isImpedimentModalOpen = signal<boolean>(false);
  impedimentDocId = signal<string | null>(null);
  impedimentReason = signal<string>('');

  competencesList = ['10/2026', '09/2026', '08/2026', '07/2026', '06/2026'];

  departmentsList = [
    { value: '', label: 'Todos os Departamentos' },
    { value: 'FISCAL', label: 'Fiscal' },
    { value: 'CONTABIL', label: 'Contábil' },
    { value: 'DP', label: 'Folha / DP' },
    { value: 'RH', label: 'Recursos Humanos' },
    { value: 'LEGALIZACAO', label: 'Legalização' },
    { value: 'GERAL', label: 'Geral' },
  ];

  modulesList = [
    { value: 'FISCAL', label: 'Fiscal (NF-e, NFS-e, Guias)' },
    { value: 'CONTABIL', label: 'Contábil (OFX, Extratos, Despesas)' },
    { value: 'DP', label: 'DP (Ponto, Encargos, Holerites)' },
    { value: 'RH', label: 'RH (Admissões, Férias, Rescisões, ASO)' },
  ];

  documentTypesList = [
    { value: '', label: 'Todos os Tipos' },
    { value: 'NFTS-e RELATORIO NOTA FISCAL DE SERVICOS ELETRONICOS DE SP', label: 'NFTS-e RELATORIO NOTA FISCAL DE SERVICOS ELETRONICOS DE SP' },
    { value: 'Relatório Unecont', label: 'Relatório Unecont' },
    { value: 'Recibo de Folha Adiantamento - TOTVS', label: 'Recibo de Folha Adiantamento - TOTVS' },
    { value: 'Extrato Folha Mensal Adiantamento - TOTVS', label: 'Extrato Folha Mensal Adiantamento - TOTVS' },
    { value: 'ARQUIVO SPED FISCAL EFD ICMS IPI', label: 'ARQUIVO SPED FISCAL EFD ICMS IPI' },
    { value: 'APURAÇÃO DE ICMS', label: 'APURAÇÃO DE ICMS' },
    { value: 'DARE 146-5', label: 'DARE 146-5' },
    { value: 'NFE_XML', label: 'NF-e XML de Entrada / Saída' },
    { value: 'OFX', label: 'Extrato Bancário OFX' },
    { value: 'GUIA_DAS', label: 'Guia DAS Simples Nacional' },
    { value: 'HOLERITE', label: 'Holerite / Recibo de Pró-labore' },
    { value: 'CONTRATO_SOCIAL', label: 'Contrato Social' },
  ];

  accessibleModules = computed(() => {
    const user = this.authService.currentUser();
    if (!user) return this.modulesList;
    if (this.authService.isSuperAdmin() || user.role === UserRole.ACCOUNTANT) {
      return this.modulesList;
    }
    if (user.role === UserRole.FISCAL_ANALYST) {
      return this.modulesList.filter((m) => m.value === 'FISCAL' || m.value === 'CONTABIL');
    }
    if (user.role === UserRole.PAYROLL_ANALYST) {
      return this.modulesList.filter((m) => m.value === 'DP' || m.value === 'RH');
    }
    if (user.allowedModules && user.allowedModules.length > 0) {
      const allowed = user.allowedModules as string[];
      return this.modulesList.filter((m) => {
        if (m.value === 'FISCAL' && allowed.includes(SystemModule.FISCAL)) return true;
        if (m.value === 'CONTABIL' && allowed.includes(SystemModule.ACCOUNTING)) return true;
        if (m.value === 'DP' && allowed.includes(SystemModule.PAYROLL)) return true;
        if (m.value === 'RH' && (allowed.includes(SystemModule.PAYROLL) || (allowed as any).includes('RH'))) return true;
        return false;
      });
    }
    return this.modulesList;
  });

  stagesList = [
    { value: 'ENVIADO', label: 'Enviado', color: 'warning' },
    { value: 'EM_ANALISE', label: 'Em Análise', color: 'primary' },
    { value: 'IMPEDIMENTO', label: 'Impedimento', color: 'danger' },
    { value: 'APROVADO', label: 'Aprovado', color: 'success' },
    { value: 'PROCESSADO', label: 'Processado', color: 'tertiary' },
    { value: 'FECHADO', label: 'Fechado', color: 'dark' },
  ];

  filteredDocuments = computed(() => {
    let list = this.documents();
    const term = this.searchTerm().toLowerCase().trim();
    const taskFilter = this.selectedTaskId();
    const docTypeFilter = this.selectedDocType();
    const deptFilter = this.selectedDepartment();

    if (taskFilter === 'AVULSO') {
      list = list.filter((d) => !d.taskId || d.attachedTo === 'Avulso');
    } else if (taskFilter) {
      list = list.filter((d) => {
        const docTaskId = typeof d.taskId === 'object' && d.taskId !== null ? (d.taskId as any)._id : d.taskId;
        return String(docTaskId) === String(taskFilter);
      });
    }

    if (docTypeFilter) {
      list = list.filter((d) => (d.documentType || '').toLowerCase() === docTypeFilter.toLowerCase());
    }

    if (deptFilter) {
      list = list.filter((d) => {
        const mod = (d.module || '').toUpperCase();
        if (deptFilter === 'DP' || deptFilter === 'FOLHA') {
          return mod === 'DP' || mod === 'FOLHA';
        }
        return mod === deptFilter.toUpperCase();
      });
    }

    if (term) {
      list = list.filter(
        (d) =>
          d.originalFilename.toLowerCase().includes(term) ||
          (d.documentType || '').toLowerCase().includes(term) ||
          (d.taskTitle || '').toLowerCase().includes(term) ||
          (d.companyName || '').toLowerCase().includes(term) ||
          (d.uploadedBy?.userName || '').toLowerCase().includes(term) ||
          (d.module || '').toLowerCase().includes(term)
      );
    }

    return list;
  });

  isCompanyPortal = computed(() => {
    return this.authService.isCompany() || this.router.url.includes('/company/');
  });

  canShowUploadButton = computed(() => {
    // Se for portal da empresa ou usuário com papel de cliente, respeita estritamente a permissão de envio avulso
    if (this.isCompanyPortal()) {
      return this.allowLooseDocumentUpload();
    }
    // Super Admin e Staff contábil sempre têm acesso ao botão de upload na esteira
    return true;
  });

  isAllSelected = computed(() => {
    const visible = this.filteredDocuments();
    if (visible.length === 0) return false;
    const selected = this.selectedDocIds();
    return visible.every((d) => selected.has(d._id));
  });

  selectedCount = computed(() => this.selectedDocIds().size);

  isCurrentCompetenceClosed = computed(() => {
    const list = this.documents();
    return list.some((d) => d.isCompetenceClosed);
  });

  // Lista de tarefas disponíveis para a empresa selecionada
  availableTasks = computed(() => {
    const all = this.tasks();
    const cId = this.selectedCompanyId();
    if (!cId) return all;
    return all.filter((t) => {
      const compId = typeof t.companyId === 'object' && t.companyId !== null ? (t.companyId as any)._id : t.companyId;
      return String(compId) === String(cId);
    });
  });

  constructor() {
    addIcons({
      linkOutline,
      folderOpenOutline,
      cloudUploadOutline,
      documentTextOutline,
      checkmarkCircleOutline,
      warningOutline,
      closeCircleOutline,
      lockClosedOutline,
      eyeOutline,
      trashOutline,
      filterOutline,
      closeOutline,
      businessOutline,
      calendarOutline,
      documentOutline,
      timeOutline,
      downloadOutline,
      checkboxOutline,
      squareOutline,
      addOutline,
      searchOutline,
      attachOutline,
      refreshOutline,
      layersOutline,
    });

    effect(() => {
      const available = this.accessibleModules();
      if (available.length > 0 && !available.some((m) => m.value === this.uploadModule())) {
        untracked(() => {
          this.uploadModule.set(available[0].value);
        });
      }
    });
  }

  ngOnInit(): void {
    this.companyService.loadCompanies().subscribe({
      next: (res) => {
        if (!this.selectedCompanyId() && res?.data && res.data.length === 1) {
          this.selectedCompanyId.set(res.data[0]._id);
          this.uploadCompanyId.set(res.data[0]._id);
        } else if (this.selectedCompanyId()) {
          this.uploadCompanyId.set(this.selectedCompanyId());
        }
        this.loadPolicySettings();
        this.loadTasksForCompany();
        this.loadDocs();
      },
      error: () => {
        this.loadPolicySettings();
        this.loadDocs();
      },
    });
  }

  loadPolicySettings(): void {
    const cId = this.selectedCompanyId();
    const companies = this.companies();
    const targetComp = companies.find((c) => String(c._id) === String(cId)) || companies[0] || this.companyService.selectedCompany();

    if (targetComp && targetComp.allowLooseDocumentUpload !== undefined) {
      this.allowLooseDocumentUpload.set(targetComp.allowLooseDocumentUpload);
      if (this.authService.isCompany() && !targetComp.allowLooseDocumentUpload) {
        this.uploadAttachedTo.set('Tarefa');
      }
      return;
    }

    this.documentService.getSettings().subscribe({
      next: (res) => {
        if (res?.data && res.data.allowLooseDocumentUpload !== undefined) {
          this.allowLooseDocumentUpload.set(res.data.allowLooseDocumentUpload);
          if (this.authService.isCompany() && !res.data.allowLooseDocumentUpload) {
            this.uploadAttachedTo.set('Tarefa');
          }
        }
      },
      error: () => {
        // Fallback para política individual da empresa
      },
    });
  }

  loadTasksForCompany(): void {
    this.taskService
      .loadTasks({
        companyId: this.selectedCompanyId() || undefined,
        competence: this.useCompetenceFilter() ? this.selectedCompetence() : undefined,
      })
      .subscribe();
  }

  loadDocs(): void {
    const isLoose = this.selectedTaskId() === 'AVULSO';
    this.documentService
      .loadDocuments({
        companyId: this.selectedCompanyId() || undefined,
        competence: this.useCompetenceFilter() ? this.selectedCompetence() : undefined,
        module: this.selectedDepartment() || undefined,
        stage: this.selectedStage() || undefined,
        documentType: this.selectedDocType() || undefined,
        taskId: isLoose ? undefined : (this.selectedTaskId() || undefined),
        attachedTo: isLoose ? 'Avulso' : undefined,
        startDate: this.startDate() || undefined,
        endDate: this.endDate() || undefined,
      })
      .subscribe();
  }

  onCompanyFilterChange(cId: string): void {
    this.selectedCompanyId.set(cId);
    this.selectedTaskId.set('');
    this.uploadCompanyId.set(cId);
    this.selectedDocIds.set(new Set<string>());
    this.loadPolicySettings();
    this.loadTasksForCompany();
    this.loadDocs();
  }

  clearCompanyFilter(): void {
    this.selectedCompanyId.set('');
    this.selectedTaskId.set('');
    this.uploadCompanyId.set('');
    this.selectedDocIds.set(new Set<string>());
    this.loadPolicySettings();
    this.loadTasksForCompany();
    this.loadDocs();
  }

  onFilterChange(): void {
    this.selectedDocIds.set(new Set<string>());
    this.loadDocs();
  }

  toggleSelectAll(): void {
    const current = new Set(this.selectedDocIds());
    const visible = this.filteredDocuments();
    if (this.isAllSelected()) {
      visible.forEach((d) => current.delete(d._id));
    } else {
      visible.forEach((d) => current.add(d._id));
    }
    this.selectedDocIds.set(current);
  }

  toggleSelectDoc(docId: string): void {
    const current = new Set(this.selectedDocIds());
    if (current.has(docId)) {
      current.delete(docId);
    } else {
      current.add(docId);
    }
    this.selectedDocIds.set(current);
  }

  isDocSelected(docId: string): boolean {
    return this.selectedDocIds().has(docId);
  }

  downloadSelected(): void {
    const ids = this.selectedDocIds();
    if (ids.size === 0) return;
    const docs = this.filteredDocuments().filter((d) => ids.has(d._id));
    for (const doc of docs) {
      const url = this.getDownloadUrl(doc);
      window.open(url, '_blank');
    }
  }

  getFileUrl(doc: IDocumentItem | any): string {
    if (!doc) return '#';
    if (typeof doc === 'string') {
      return doc;
    }
    return this.documentService.getFileViewUrl(doc._id);
  }

  getDownloadUrl(doc: IDocumentItem | any): string {
    if (!doc) return '#';
    if (typeof doc === 'string') {
      return doc;
    }
    return this.documentService.getFileDownloadUrl(doc._id);
  }

  // Drag & Drop
  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
    if (event.dataTransfer && event.dataTransfer.files.length > 0) {
      const files = Array.from(event.dataTransfer.files);
      this.selectedFiles.set(files);
      this.selectedFile.set(files[0]);
      this.analyzeSelectedFiles(files);
      if (this.selectedCompanyId() && !this.uploadCompanyId()) {
        this.uploadCompanyId.set(this.selectedCompanyId());
      }
    }
  }

  onFileSelected(event: any): void {
    const files = event.target.files;
    if (files && files.length > 0) {
      const fileArray = Array.from(files) as File[];
      this.selectedFiles.set(fileArray);
      this.selectedFile.set(fileArray[0]);
      this.analyzeSelectedFiles(fileArray);
      if (this.selectedCompanyId() && !this.uploadCompanyId()) {
        this.uploadCompanyId.set(this.selectedCompanyId());
      }
    }
  }

  analyzeSelectedFiles(files: File[]): void {
    if (!files.length) return;
    const formData = new FormData();
    files.forEach((f) => formData.append('files', f));
    formData.append('module', this.uploadModule());

    this.documentService.previewIntelligence(formData).subscribe({
      next: (res) => {
        const items = res.data || [];
        this.previewDetails.set(items);

        const first = items[0];
        if (first?.competence) {
          this.selectedCompetence.set(first.competence);
        }

        const candidateNames = [first?.issuerName, first?.recipientName]
          .filter(Boolean)
          .map((n: string) => n.toLowerCase());

        if (candidateNames.length && !this.uploadCompanyId()) {
          const matched = this.companies().find((c) => {
            const corp = (c.corporateName || '').toLowerCase();
            const trade = (c.tradeName || '').toLowerCase();
            return candidateNames.some((name) => (corp && name.includes(corp)) || (trade && name.includes(trade)));
          });
          if (matched) {
            this.uploadCompanyId.set(matched._id);
            this.loadTasksForCompany();
          }
        }
      },
      error: () => {},
    });
  }

  filteredTasksForUpload = computed(() => {
    const mod = (this.uploadModule() || '').toUpperCase();
    return this.tasks().filter((t: any) => !t.category || String(t.category).toUpperCase() === mod);
  });

  detectFilePreviewType(filename: string): string {
    const lower = filename.toLowerCase();
    if (lower.endsWith('.xml')) return 'XML Fiscal';
    if (lower.endsWith('.ofx')) return 'Extrato OFX';
    if (lower.endsWith('.pdf')) return 'PDF';
    if (lower.endsWith('.xlsx') || lower.endsWith('.csv')) return 'Planilha';
    if (lower.endsWith('.png') || lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'Imagem';
    return 'Documento';
  }

  removeSelectedFile(index: number): void {
    const updated = this.selectedFiles().filter((_, i) => i !== index);
    this.selectedFiles.set(updated);
    this.selectedFile.set(updated[0] || null);
  }

  submitUpload(): void {
    const file = this.selectedFile();
    if (!file) return;

    const targetCompId = this.uploadCompanyId() || this.selectedCompanyId();
    if (!targetCompId) {
      this.toastCtrl
        .create({
          message: 'Por favor, selecione para qual Empresa o arquivo será direcionado.',
          duration: 3500,
          color: 'warning',
          position: 'top',
        })
        .then((t) => t.present());
      return;
    }

    if (this.authService.isCompany() && !this.allowLooseDocumentUpload()) {
      if (this.uploadAttachedTo() === 'Avulso' || !this.uploadTaskId()) {
        this.toastCtrl
          .create({
            message: 'O envio de documentos avulsos foi desativado pelo escritório contábil. Todo documento deve ser vinculado a uma Tarefa da Linha do Tempo.',
            duration: 4500,
            color: 'warning',
            position: 'top',
          })
          .then((t) => t.present());
        return;
      }
    }

    const files = this.selectedFiles();
    const formData = new FormData();
    formData.append('companyId', targetCompId);
    formData.append('competence', this.selectedCompetence());
    formData.append('module', this.uploadModule());
    formData.append('documentType', this.uploadDocType());

    if (this.uploadAttachedTo() === 'Tarefa' && this.uploadTaskId()) {
      formData.append('taskId', this.uploadTaskId());
    }

    if (files.length > 1) {
      files.forEach((f) => formData.append('files', f));
      this.documentService.uploadDocumentsBatch(formData).subscribe({
        next: (res) => {
          this.toastCtrl
            .create({
              message: res?.message || `${files.length} arquivos enviados com sucesso e integrados ao sistema!`,
              duration: 5000,
              color: 'success',
              position: 'top',
            })
            .then((t) => t.present());

          this.selectedFile.set(null);
          this.selectedFiles.set([]);
          this.isUploadCardOpen.set(false);
          this.loadDocs();
        },
        error: (err) => {
          this.toastCtrl
            .create({
              message: err?.error?.error?.message || 'Erro ao enviar arquivos em lote.',
              duration: 3500,
              color: 'danger',
              position: 'top',
            })
            .then((t) => t.present());
        },
      });
      return;
    }

    formData.append('file', file);

    this.documentService.uploadDocument(formData).subscribe({
      next: () => {
        this.toastCtrl
          .create({
            message: `Arquivo '${file.name}' enviado com sucesso e integrado ao sistema!`,
            duration: 3000,
            color: 'success',
            position: 'top',
          })
          .then((t) => t.present());

        this.selectedFile.set(null);
        this.isUploadCardOpen.set(false);
        this.loadDocs();
      },
      error: (err) => {
        this.toastCtrl
          .create({
            message: err.error?.error?.message || 'Falha ao enviar arquivo.',
            duration: 4000,
            color: 'danger',
            position: 'top',
          })
          .then((t) => t.present());
      },
    });
  }

  changeStage(doc: IDocumentItem, stage: string): void {
    if (stage === 'IMPEDIMENTO') {
      this.impedimentDocId.set(doc._id);
      this.impedimentReason.set('');
      this.isImpedimentModalOpen.set(true);
      return;
    }

    this.documentService.updateStage(doc._id, stage).subscribe({
      next: () => {
        this.toastCtrl
          .create({
            message: `Estágio alterado para '${stage}' com sucesso.`,
            duration: 2500,
            color: 'success',
            position: 'top',
          })
          .then((t) => t.present());
      },
    });
  }

  confirmImpediment(): void {
    const docId = this.impedimentDocId();
    const reason = this.impedimentReason().trim();
    if (!docId || !reason) return;

    this.documentService.updateStage(docId, 'IMPEDIMENTO', reason).subscribe({
      next: () => {
        this.closeImpedimentModal();
        this.toastCtrl
          .create({
            message: 'Impedimento registrado e cliente notificado com sucesso.',
            duration: 3000,
            color: 'warning',
            position: 'top',
          })
          .then((t) => t.present());
      },
    });
  }

  closeImpedimentModal(): void {
    this.isImpedimentModalOpen.set(false);
    this.impedimentDocId.set(null);
    this.impedimentReason.set('');
  }

  goToTask(doc: IDocumentItem): void {
    const taskId = typeof doc.taskId === 'string' ? doc.taskId : doc.taskId?._id;
    if (!taskId) return;
    this.router.navigate(['/admin/tasks'], { queryParams: { taskId } });
  }

  async promptLinkTask(doc: IDocumentItem): Promise<void> {
    const tasks = this.availableTasks();
    if (!tasks.length) {
      const t = await this.toastCtrl.create({
        message: 'Nenhuma tarefa encontrada na competência atual para vincular.',
        duration: 3000,
        color: 'warning',
        position: 'top',
      });
      await t.present();
      return;
    }

    const alert = await this.alertCtrl.create({
      header: 'Vincular Documento à Tarefa',
      subHeader: doc.originalFilename,
      inputs: tasks.map((t) => ({
        type: 'radio' as const,
        label: t.title,
        value: t._id,
      })),
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Vincular',
          handler: (taskId: string) => {
            if (!taskId) return;
            this.documentService.linkDocumentToTask(doc._id, taskId).subscribe({
              next: (res) => {
                this.toastCtrl
                  .create({
                    message: res.message || 'Documento vinculado à tarefa!',
                    duration: 3000,
                    color: 'success',
                    position: 'top',
                  })
                  .then((toast) => toast.present());
                this.loadDocs();
              },
              error: () => {
                this.toastCtrl
                  .create({
                    message: 'Erro ao vincular documento à tarefa.',
                    duration: 3000,
                    color: 'danger',
                    position: 'top',
                  })
                  .then((toast) => toast.present());
              },
            });
          },
        },
      ],
    });
    await alert.present();
  }

  deleteDoc(doc: IDocumentItem): void {
    if (!confirm(`Deseja realmente excluir o documento '${doc.originalFilename}'?`)) return;

    this.documentService.deleteDocument(doc._id).subscribe({
      next: () => {
        this.toastCtrl
          .create({
            message: 'Documento excluído com sucesso.',
            duration: 2500,
            color: 'success',
            position: 'top',
          })
          .then((t) => t.present());
      },
    });
  }

  closeCompetence(): void {
    const cId = this.selectedCompanyId();
    if (!cId) return;

    if (!confirm(`Deseja formalmente encerrar a competência ${this.selectedCompetence()}?`)) return;

    this.documentService.closeCompetence(cId, this.selectedCompetence(), this.selectedDepartment() || 'FISCAL').subscribe({
      next: (res) => {
        this.toastCtrl
          .create({
            message: `Competência ${this.selectedCompetence()} encerrada. ${res.data?.documentsClosed || 0} documentos fechados.`,
            duration: 3500,
            color: 'dark',
            position: 'top',
          })
          .then((t) => t.present());
        this.loadDocs();
      },
    });
  }

  formatSize(bytes: number): string {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }

  getStageBadge(stage: string): { label: string; color: string } {
    return this.stagesList.find((s) => s.value === stage) || { label: stage, color: 'medium' };
  }
}
