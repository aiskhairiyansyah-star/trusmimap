import { Component, inject } from '@angular/core';
import { NavController } from '@ionic/angular';

@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss'],
  standalone: false,
})
export class TabsPage {
  private navCtrl = inject(NavController);

  constructor() {}

  openCreatePoint(): void {
    this.navCtrl.navigateForward('/createpoint');
  }
}