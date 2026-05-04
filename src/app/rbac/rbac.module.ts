import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PermissionModule } from './permission/permission.module';
import { ModuleModule } from './module/module.module';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    PermissionModule,
    ModuleModule
  ],
  exports: [PermissionModule, ModuleModule]
})
export class RbacModule { }
