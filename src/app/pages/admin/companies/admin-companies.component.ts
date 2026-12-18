import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonButton,
  IonIcon,
  IonBadge,
  IonSpinner,
  IonItem,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonModal,
  IonButtons,
  IonGrid,
  IonRow,
  IonCol,
  IonSearchbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  businessOutline,
  addCircleOutline,
  searchOutline,
  personOutline,
  mailOutline,
  callOutline,
  locationOutline,
  documentTextOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  closeOutline,
  shieldCheckmarkOutline,
  cashOutline,
  createOutline,
  checkboxOutline,
} from 'ionicons/icons';
import { CompanyService } from '../../../services/company/company.service';
import { ICompany, TaxRegime } from '../../../models/company.model';
import { CompanyTasksManagerComponent } from '../../../components/company-tasks-manager/company-tasks-manager.component';

@Component({
  selector: 'app-admin-companies',
  templateUrl: './admin-companies.component.html',
  styleUrls: ['./admin-companies.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonButton,
    IonIcon,
    IonBadge,
    IonSpinner,
    IonItem,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonModal,
    IonButtons,
    IonGrid,
    IonRow,
    IonCol,
    IonSearchbar,
    CompanyTasksManagerComponent,
  ],
})
export class AdminCompaniesComponent implements OnInit {
  private companyService = inject(CompanyService);
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);

  // Signals
  companies = signal<ICompany[]>([]);
  isLoading = signal<boolean>(false);
  searchTerm = signal<string>('');
  selectedFilterRegime = signal<string>('ALL');
  isModalOpen = signal<boolean>(false);
  isSaving = signal<boolean>(false);

  // Modal de Tarefas do Cliente (Estilo Gestta)
  isTasksManagerOpen = signal<boolean>(false);
  selectedCompanyForTasks = signal<ICompany | null>(null);

  // Form
  companyForm!: FormGroup;

  // Computeds
  filteredCompanies = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();
    const regime = this.selectedFilterRegime();

    return this.companies().filter((c) => {
      const matchesTerm =
        !term ||
        c.corporateName?.toLowerCase().includes(term) ||
        c.tradeName?.toLowerCase().includes(term) ||
        c.cnpj?.includes(term);

      const matchesRegime = regime === 'ALL' || c.taxRegime === regime;

      return matchesTerm && matchesRegime;
    });
  });

  totalCompanies = computed(() => this.companies().length);
  simplesCount = computed(() => this.companies().filter((c) => c.taxRegime === TaxRegime.SIMPLES_NACIONAL).length);
  presumidoCount = computed(() => this.companies().filter((c) => c.taxRegime === TaxRegime.LUCRO_PRESUMIDO).length);
  realCount = computed(() => this.companies().filter((c) => c.taxRegime === TaxRegime.LUCRO_REAL).length);

  constructor() {
    addIcons({
      businessOutline,
      addCircleOutline,
      searchOutline,
      personOutline,
      mailOutline,
      callOutline,
      locationOutline,
      documentTextOutline,
      checkmarkCircleOutline,
      closeCircleOutline,
      closeOutline,
      shieldCheckmarkOutline,
      cashOutline,
      createOutline,
      checkboxOutline,
    });
    this.initForm();
  }

  defaultModalTab = signal<string>('detalhes');

  openEditModal(company: ICompany, tab: string = 'detalhes'): void {
    this.selectedCompanyForTasks.set(company);
    this.defaultModalTab.set(tab);
    this.isTasksManagerOpen.set(true);
  }

  openTasksManager(company: ICompany): void {
    this.openEditModal(company, 'tarefas');
  }

  closeTasksManager(): void {
    this.isTasksManagerOpen.set(false);
    this.selectedCompanyForTasks.set(null);
  }

  ngOnInit(): void {
    this.loadCompanies();
  }

  initForm(): void {
    this.companyForm = this.fb.group({
      code: [''],
      corporateName: ['', [Validators.required]],
      tradeName: ['', [Validators.required]],
      cnpj: ['', [Validators.required]],
      stateRegistration: [''],
      municipalRegistration: [''],
      taxRegime: [TaxRegime.SIMPLES_NACIONAL, [Validators.required]],
      openingDate: [''],
      cnaePrincipal: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required]],
      street: ['', [Validators.required]],
      number: ['', [Validators.required]],
      complement: [''],
      neighborhood: ['', [Validators.required]],
      city: ['', [Validators.required]],
      state: ['SP', [Validators.required]],
      zipCode: ['', [Validators.required]],
      partnerName: ['', [Validators.required]],
      partnerCpf: ['', [Validators.required]],
      partnerEmail: [''],
    });
  }

  loadCompanies(): void {
    this.isLoading.set(true);
    this.companyService.getCompanies().subscribe({
      next: (res) => {
        this.isLoading.set(false);
        if (res.success && res.data) {
          this.companies.set(res.data);
        }
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }

  onSearchChange(event: any): void {
    this.searchTerm.set(event.detail.value || '');
  }

  onRegimeFilterChange(event: any): void {
    this.selectedFilterRegime.set(event.detail.value || 'ALL');
  }

  openNewCompanyModal(): void {
    this.companyForm.reset({
      taxRegime: TaxRegime.SIMPLES_NACIONAL,
      state: 'SP',
    });
    this.isModalOpen.set(true);
  }

  closeModal(): void {
    this.isModalOpen.set(false);
  }

  saveCompany(): void {
    if (this.companyForm.invalid) {
      this.companyForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    const raw = this.companyForm.getRawValue();

    const payload = {
      code: raw.code?.trim() || undefined,
      corporateName: raw.corporateName,
      tradeName: raw.tradeName,
      cnpj: raw.cnpj,
      stateRegistration: raw.stateRegistration?.trim() || undefined,
      municipalRegistration: raw.municipalRegistration?.trim() || undefined,
      taxRegime: raw.taxRegime,
      openingDate: raw.openingDate || undefined,
      cnaePrincipal: raw.cnaePrincipal,
      email: raw.email,
      phone: raw.phone,
      address: {
        street: raw.street,
        number: raw.number,
        complement: raw.complement?.trim() || undefined,
        neighborhood: raw.neighborhood,
        city: raw.city,
        state: raw.state,
        zipCode: raw.zipCode,
      },
      partners: [
        {
          name: raw.partnerName,
          cpf: raw.partnerCpf,
          email: raw.partnerEmail,
          isResponsible: true,
          quotaPercentage: 100,
        },
      ],
      active: true,
    };

    this.companyService.createCompany(payload as any).subscribe({
      next: (res) => {
        this.isSaving.set(false);
        this.closeModal();
        this.loadCompanies();
      },
      error: () => {
        this.isSaving.set(false);
      },
    });
  }

  getRegimeBadgeClass(regime: string): string {
    switch (regime) {
      case TaxRegime.SIMPLES_NACIONAL:
        return 'badge-simples';
      case TaxRegime.LUCRO_PRESUMIDO:
        return 'badge-presumido';
      case TaxRegime.LUCRO_REAL:
        return 'badge-real';
      default:
        return 'badge-default';
    }
  }

  lookupCnpj(): void {
    const cnpj = (this.companyForm.get('cnpj')?.value || '').replace(/\D/g, '');
    if (cnpj.length !== 14) return;

    this.http.get<any>(`https://brasilapi.com.br/api/cnpj/v1/${cnpj}`).subscribe({
      next: (data) => {
        this.companyForm.patchValue({
          corporateName: data.razao_social || this.companyForm.get('corporateName')?.value,
          tradeName: data.nome_fantasia || data.razao_social || this.companyForm.get('tradeName')?.value,
          mainCnae: data.cnae_fiscal ? `${data.cnae_fiscal} - ${data.cnae_fiscal_descricao || ''}` : this.companyForm.get('mainCnae')?.value,
          openingDate: data.data_inicio_atividade || this.companyForm.get('openingDate')?.value,
          email: data.email || this.companyForm.get('email')?.value,
          phone: data.ddd_telefone_1 || this.companyForm.get('phone')?.value,
          street: data.logradouro || this.companyForm.get('street')?.value,
          number: data.numero || this.companyForm.get('number')?.value,
          complement: data.complemento || this.companyForm.get('complement')?.value,
          neighborhood: data.bairro || this.companyForm.get('neighborhood')?.value,
          city: data.municipio || this.companyForm.get('city')?.value,
          state: data.uf || this.companyForm.get('state')?.value,
          zipCode: data.cep || this.companyForm.get('zipCode')?.value,
        });
      },
      error: () => {},
    });
  }

  lookupCep(): void {
    const cep = (this.companyForm.get('zipCode')?.value || '').replace(/\D/g, '');
    if (cep.length !== 8) return;

    this.http.get<any>(`https://viacep.com.br/ws/${cep}/json/`).subscribe({
      next: (data) => {
        if (data?.erro) return;
        this.companyForm.patchValue({
          street: data.logradouro || this.companyForm.get('street')?.value,
          neighborhood: data.bairro || this.companyForm.get('neighborhood')?.value,
          city: data.localidade || this.companyForm.get('city')?.value,
          state: data.uf || this.companyForm.get('state')?.value,
        });
      },
      error: () => {},
    });
  }

  formatCNPJ(cnpj: string): string {
    if (!cnpj) return '';
    const clean = cnpj.replace(/\D/g, '');
    if (clean.length === 14) {
      return clean.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
    }
    return cnpj;
  }
}
