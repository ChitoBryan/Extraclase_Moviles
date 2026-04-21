import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonSearchbar,
  IonList,
  IonItem,
  IonAvatar,
  IonLabel,
  IonInput,
  IonTextarea,
  AlertController
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonSearchbar,
    IonList,
    IonItem,
    IonAvatar,
    IonLabel,
    IonInput,
    IonTextarea
  ],
})
export class HomePage {

  vista: string = 'lista';
  modoEdicion: boolean = false;
  textoBuscar: string = '';

  locales: any[] = [];
  localesFiltrados: any[] = [];

  form = { id: '', descripcion: '', recomendacion: '' };

  constructor(private alertCtrl: AlertController) {
    try {
      this.cargarLocales();
    } catch (e) {
      this.locales = [];
      this.localesFiltrados = [];
    }
    this.vista = 'lista';
  }

  cargarLocales() {
    try {
      const data = localStorage.getItem('locales');
      this.locales = data ? JSON.parse(data) : [];
    } catch (e) {
      this.locales = [];
    }
    this.localesFiltrados = [...this.locales];
  }

  guardarStorage() {
    try {
      localStorage.setItem('locales', JSON.stringify(this.locales));
    } catch (e) {
      console.error('Error guardando en localStorage:', e);
    }
  }

  abrirFormulario(local: any) {
    if (local) {
      this.form = { ...local };
      this.modoEdicion = true;
    } else {
      this.form = { id: '', descripcion: '', recomendacion: '' };
      this.modoEdicion = false;
    }
    this.vista = 'formulario';
  }

  limpiarFormulario() {
    this.form = { id: '', descripcion: '', recomendacion: '' };
  }

  guardar() {
    if (!this.form.id || !this.form.descripcion || !this.form.recomendacion) {
      this.mostrarAlerta('Error', 'Todos los campos son obligatorios.');
      return;
    }
    if (!this.modoEdicion) {
      const existe = this.locales.find(l => l.id === this.form.id);
      if (existe) {
        this.mostrarAlerta('Error', 'Ya existe un local con ese código.');
        return;
      }
      this.locales.push({ ...this.form });
    } else {
      const index = this.locales.findIndex(l => l.id === this.form.id);
      this.locales[index] = { ...this.form };
    }
    this.guardarStorage();
    this.cargarLocales();
    this.vista = 'lista';
  }

  seleccionar(local: any) {
    this.abrirFormulario(local);
  }

  async confirmarEliminar(local: any) {
    const alert = await this.alertCtrl.create({
      header: 'Eliminar',
      message: `¿Eliminar "${local.descripcion}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          handler: () => {
            this.locales = this.locales.filter(l => l.id !== local.id);
            this.guardarStorage();
            this.cargarLocales();
          }
        }
      ]
    });
    await alert.present();
  }

  buscar() {
    const texto = this.textoBuscar.toLowerCase();
    this.localesFiltrados = this.locales.filter(l =>
      l.id.toLowerCase().includes(texto) ||
      l.descripcion.toLowerCase().includes(texto)
    );
  }

  async mostrarAlerta(header: string, message: string) {
    const alert = await this.alertCtrl.create({ header, message, buttons: ['OK'] });
    await alert.present();
  }
}