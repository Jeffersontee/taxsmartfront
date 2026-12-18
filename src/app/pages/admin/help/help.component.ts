import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { chevronDownOutline, chevronForwardOutline, helpCircleOutline } from 'ionicons/icons';

interface HelpTopic {
  id: string;
  title: string;
  summary: string;
  items: string[];
}

@Component({
  selector: 'app-help',
  standalone: true,
  imports: [CommonModule, IonIcon],
  template: `
    <div class="help-page">
      <div class="help-header">
        <span class="badge-tag">CENTRAL DE AJUDA • ORIENTAÇÕES</span>
        <h1>Guia de Uso do TaxSmart</h1>
        <p>Clique nos tópicos abaixo para entender cada módulo e seus campos.</p>
      </div>

      <div class="help-list">
        @for (topic of topics; track topic.id) {
          <div class="help-card">
            <button type="button" class="help-trigger" (click)="toggle(topic.id)">
              <div class="trigger-left">
                <ion-icon name="help-circle-outline"></ion-icon>
                <div>
                  <h3>{{ topic.title }}</h3>
                  <span>{{ topic.summary }}</span>
                </div>
              </div>
              <ion-icon [name]="openId() === topic.id ? 'chevron-down-outline' : 'chevron-forward-outline'"></ion-icon>
            </button>

            @if (openId() === topic.id) {
              <ul class="help-body">
                @for (item of topic.items; track $index) {
                  <li>{{ item }}</li>
                }
              </ul>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .help-page { width: 100%; padding: 24px; box-sizing: border-box; max-width: 1040px; }
    .help-header { margin-bottom: 20px; }
    .badge-tag { font-size: 0.72rem; font-weight: 800; color: #ea580c; text-transform: uppercase; }
    h1 { margin: 4px 0; font-size: 1.5rem; font-weight: 800; color: #0f172a; }
    .help-header p { margin: 0; color: #64748b; font-size: 0.9rem; }
    .help-list { display: flex; flex-direction: column; gap: 12px; }
    .help-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; }
    .help-trigger { width: 100%; background: none; border: none; padding: 16px 18px; display: flex; align-items: center; justify-content: space-between; cursor: pointer; text-align: left; }
    .trigger-left { display: flex; align-items: center; gap: 12px; }
    .trigger-left ion-icon { font-size: 1.5rem; color: #ea580c; }
    .trigger-left h3 { margin: 0; font-size: 1rem; font-weight: 700; color: #0f172a; }
    .trigger-left span { font-size: 0.82rem; color: #64748b; }
    .help-body { margin: 0; padding: 0 20px 16px 46px; color: #334155; font-size: 0.88rem; line-height: 1.6; }
  `],
})
export class HelpComponent {
  openId = signal<string | null>('tasks');

  topics: HelpTopic[] = [
    {
      id: 'tasks',
      title: 'Tarefas & Templates',
      summary: 'Como criar obrigações, solicitar documentos e usar templates recorrentes.',
      items: [
        'Use + Nova Tarefa para criar uma obrigação avulsa ou a partir de um Template.',
        'Em Documentos Solicitados, o cliente e a equipe podem anexar os arquivos exigidos.',
        'Em SISTEMA → Templates de Tarefas, configure modelos mensais/anuais por Regime Tributário.',
      ],
    },
    {
      id: 'documents',
      title: 'Central de Documentos & Leitura Inteligente',
      summary: 'Upload em lote, preview automático e vínculo com tarefas.',
      items: [
        'Arraste vários arquivos (XML, PDF, OFX) para ver o preview com Competência, Número, Valor e Prestador/Tomador.',
        'Escolha Empresa, Departamento/Módulo e Tarefa Vinculada antes de enviar, ou vincule depois na coluna Ações.',
      ],
    },
    {
      id: 'fiscal',
      title: 'Módulo Fiscal & Tributário',
      summary: 'DF-es, competência dinâmica e apuração.',
      items: [
        'Selecione a Empresa e a Competência (MM/YYYY) no topo para filtrar notas e guias.',
        'XMLs e PDFs fiscais enviados alimentam automaticamente a aba Notas Fiscais & Faturamento.',
      ],
    },
    {
      id: 'lgpd',
      title: 'Área do Usuário & LGPD',
      summary: 'Privacidade, exclusão e bloqueio de contas.',
      items: [
        'Acesse Minha Conta clicando no seu perfil ou em Área do Usuário para visualizar seus dados.',
        'Você pode excluir/anonimizar sua conta a qualquer momento em conformidade com a LGPD.',
      ],
    },
  ];

  constructor() {
    addIcons({ chevronDownOutline, chevronForwardOutline, helpCircleOutline });
  }

  toggle(id: string): void {
    this.openId.set(this.openId() === id ? null : id);
  }
}
