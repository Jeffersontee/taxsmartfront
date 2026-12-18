import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AlertController, IonBadge, IonButton, IonIcon, ToastController } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { personCircleOutline, shieldCheckmarkOutline, trashOutline } from 'ionicons/icons';
import { AuthService } from '../../../services/auth/auth.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, IonButton, IonIcon, IonBadge],
  template: `
    <div class="profile-page">
      <div class="profile-header">
        <span class="badge-tag">ÁREA DO USUÁRIO • LGPD</span>
        <h1>Minha Conta &amp; Privacidade</h1>
        <p>Visualize seus dados cadastrais e gerencie a privacidade da sua conta.</p>
      </div>

      <div class="profile-card">
        <div class="user-row">
          <ion-icon name="person-circle-outline" class="avatar-icon"></ion-icon>
          <div>
            <h2>{{ authService.currentUser()?.name || 'Usuário' }}</h2>
            <p>{{ authService.currentUser()?.email }}</p>
            <ion-badge color="primary">{{ authService.currentUser()?.role }}</ion-badge>
          </div>
        </div>
      </div>

      <div class="lgpd-card">
        <div class="lgpd-title">
          <ion-icon name="shield-checkmark-outline"></ion-icon>
          <h3>Privacidade &amp; Exclusão de Conta (LGPD)</h3>
        </div>
        <p>
          Conforme a Lei Geral de Proteção de Dados (LGPD), você pode solicitar a exclusão e anonimização dos seus dados pessoais a qualquer momento. Registros fiscais e contábeis obrigatórios por lei são preservados de forma anonimizada.
        </p>
        <ion-button color="danger" fill="outline" (click)="confirmDeleteAccount()" [disabled]="isDeleting()">
          <ion-icon name="trash-outline" slot="start"></ion-icon>
          {{ isDeleting() ? 'Excluindo...' : 'Excluir minha conta' }}
        </ion-button>
      </div>
    </div>
  `,
  styles: [`
    .profile-page { width: 100%; padding: 24px; box-sizing: border-box; max-width: 960px; }
    .profile-header { margin-bottom: 20px; }
    .badge-tag { font-size: 0.72rem; font-weight: 800; color: #ea580c; text-transform: uppercase; }
    h1 { margin: 4px 0; font-size: 1.5rem; font-weight: 800; color: #0f172a; }
    .profile-header p { margin: 0; color: #64748b; font-size: 0.9rem; }
    .profile-card, .lgpd-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 20px; margin-bottom: 18px; }
    .user-row { display: flex; align-items: center; gap: 16px; }
    .avatar-icon { font-size: 3.5rem; color: #ea580c; }
    .user-row h2 { margin: 0 0 4px; font-size: 1.15rem; font-weight: 700; }
    .user-row p { margin: 0 0 8px; color: #64748b; font-size: 0.88rem; }
    .lgpd-title { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; color: #b91c1c; }
    .lgpd-title h3 { margin: 0; font-size: 1.05rem; font-weight: 700; }
    .lgpd-card p { color: #475569; font-size: 0.88rem; line-height: 1.5; margin-bottom: 14px; }
  `],
})
export class ProfileComponent {
  authService = inject(AuthService);
  private http = inject(HttpClient);
  private alertCtrl = inject(AlertController);
  private toastCtrl = inject(ToastController);
  private router = inject(Router);

  isDeleting = signal(false);

  constructor() {
    addIcons({ personCircleOutline, shieldCheckmarkOutline, trashOutline });
  }

  async confirmDeleteAccount(): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Excluir minha conta (LGPD)',
      message: 'Tem certeza? Seus dados pessoais serão anonimizados e você perderá o acesso ao sistema.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Sim, excluir',
          role: 'destructive',
          handler: () => {
            this.isDeleting.set(true);
            this.http.delete<any>(`${environment.apiUrl}/auth/me`).subscribe({
              next: () => {
                this.isDeleting.set(false);
                this.toastCtrl.create({ message: 'Conta excluída conforme LGPD.', duration: 3000, color: 'success', position: 'top' }).then((t) => t.present());
                this.authService.logout();
                this.router.navigate(['/login']);
              },
              error: () => {
                this.isDeleting.set(false);
                this.toastCtrl.create({ message: 'Erro ao excluir conta.', duration: 3000, color: 'danger', position: 'top' }).then((t) => t.present());
              },
            });
          },
        },
      ],
    });
    await alert.present();
  }
}
