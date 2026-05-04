import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RoleComponent } from './role.component';

const routes: Routes = [
  { path: '', component: RoleComponent }
];

@NgModule({
  imports: [RoleComponent, RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RoleModule { }
