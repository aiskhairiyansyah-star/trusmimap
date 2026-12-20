import { Component, OnInit, inject } from '@angular/core';
import { NavController } from '@ionic/angular';

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  standalone: false,
})
export class Tab3Page implements OnInit {
  private navCtrl = inject(NavController);

  constructor() {}

  ngOnInit(): void {
    this.navCtrl.navigateRoot('/createpoint');
  }
}