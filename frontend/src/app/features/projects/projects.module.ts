import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProjectCardComponent } from './project-card.component';
import { ProjectDetailComponent } from './project-detail.component';
import { ProjectFormComponent } from './project-form.component';
import { DeliveryFormComponent } from './delivery-form.component';
import { CommentFormComponent } from './comment-form.component';

@NgModule({
  declarations: [ProjectCardComponent, ProjectDetailComponent, ProjectFormComponent, DeliveryFormComponent, CommentFormComponent],
  imports: [CommonModule, FormsModule],
  exports: [ProjectCardComponent, ProjectDetailComponent, ProjectFormComponent, DeliveryFormComponent, CommentFormComponent]
})
export class ProjectsModule {}
