import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { EditpointPageRoutingModule } from './editpoint-routing.module';
import { EditpointPage } from './editpoint.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    EditpointPageRoutingModule,
    EditpointPage
  ]
})
export class EditpointPageModule {}