import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import {
  IonButton,
  IonIcon,
  IonBadge,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, trashOutline, documentTextOutline, checkmarkCircleOutline } from 'ionicons/icons';
import { environment } from '../../../../environments/environment';
import { TaskService } from '../../../services/task/task.service';

@Component({
  selector: 'app-task-templates',
  standalone: true,
  imports: [CommonModule, FormsModule, IonButton, IonIcon, IonBadge],
  templateUrl: './task-templates.component.html',
  styleUrl: './task-templates.component.scss',
})
export class TaskTemplatesComponent implements OnInit {
  private http = inject(HttpClient);
  private taskService = inject(TaskService);
  private toastCtrl = inject(ToastController);
  private baseUrl = `${environment.apiUrl}/tasks/templates`;

  templates = signal<any[]>([]);
  searchTerm = signal('');
  filterCategory = signal('');
  filteredTemplates = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const cat = this.filterCategory();
    return this.templates().filter((t) => {
      const matchCat = !cat || t.category === cat;
      const matchTerm = !term || (t.name || '').toLowerCase().includes(term);
      return matchCat && matchTerm;
    });
  });

  showForm = signal(false);
  editingId = signal<string | null>(null);

  formName = '';
  formCategory = 'FISCAL';
  formDueDay = 15;
  formRecurrence = 'MENSAL';
  availableRegimes = ['SIMPLES_NACIONAL', 'LUCRO_PRESUMIDO', 'LUCRO_REAL', 'MEI'];
  formTargetRegimes = signal<string[]>([]);
  formDocs = signal<{ title: string; description: string; isRequired: boolean }[]>([]);

  constructor() {
    addIcons({ addOutline, trashOutline, documentTextOutline, checkmarkCircleOutline });
  }

  ngOnInit(): void {
    this.loadTemplates();
  }

  loadTemplates(): void {
    this.taskService.loadTemplates().subscribe({
      next: (res) => this.templates.set(res.data || []),
      error: () => {},
    });
  }

  openNewForm(): void {
    this.editingId.set(null);
    this.formName = '';
    this.formCategory = 'FISCAL';
    this.formDueDay = 15;
    this.formRecurrence = 'MENSAL';
    this.formTargetRegimes.set([]);
    this.formDocs.set([{ title: '', description: '', isRequired: true }]);
    this.showForm.set(true);
  }

  editTemplate(tpl: any): void {
    this.editingId.set(tpl._id);
    this.formName = tpl.name;
    this.formCategory = tpl.category || 'FISCAL';
    this.formDueDay = tpl.defaultDueDay || 15;
    this.formRecurrence = tpl.recurrence || 'MENSAL';
    this.formTargetRegimes.set(tpl.targetRegimes || []);
    this.formDocs.set((tpl.requiredDocuments || []).map((d: any) => ({ ...d })));
    this.showForm.set(true);
  }

  addDocItem(): void {
    this.formDocs.update((list) => [...list, { title: '', description: '', isRequired: true }]);
  }

  removeDocItem(index: number): void {
    this.formDocs.update((list) => list.filter((_, i) => i !== index));
  }

  toggleRegime(reg: string): void {
    this.formTargetRegimes.update((list) =>
      list.includes(reg) ? list.filter((r) => r !== reg) : [...list, reg]
    );
  }

  saveTemplate(): void {
    if (!this.formName.trim()) return;
    const payload = {
      name: this.formName.trim(),
      category: this.formCategory,
      defaultDueDay: this.formDueDay,
      recurrence: this.formRecurrence,
      targetRegimes: this.formTargetRegimes(),
      requiredDocuments: this.formDocs().filter((d) => d.title.trim()),
    };

    const req = this.editingId()
      ? this.http.put<any>(`${this.baseUrl}/${this.editingId()}`, payload)
      : this.http.post<any>(this.baseUrl, payload);

    req.subscribe({
      next: () => {
        this.showForm.set(false);
        this.loadTemplates();
        this.toastCtrl.create({ message: 'Template salvo com sucesso!', duration: 2500, color: 'success', position: 'top' }).then((t) => t.present());
      },
      error: () => {
        this.toastCtrl.create({ message: 'Erro ao salvar template.', duration: 3000, color: 'danger', position: 'top' }).then((t) => t.present());
      },
    });
  }
}
