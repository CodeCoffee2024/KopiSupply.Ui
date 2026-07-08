import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  { path: '', redirectTo: '/modules', pathMatch: 'full' },
  { path: 'modules', loadChildren: () => import('./rbac/module/module.module').then(m => m.ModuleModule) },
  { path: 'permissions', loadChildren: () => import('./rbac/permission/permission.module').then(m => m.PermissionModule) },
  { path: 'roles', loadChildren: () => import('./rbac/role/role.module').then(m => m.RoleModule) },
  { path: 'users', loadChildren: () => import('./rbac/user/user.module').then(m => m.UserModule) },
  { path: 'units', loadChildren: () => import('./unit/unit.module').then(m => m.UnitModule) },
  { path: 'product-categories', loadChildren: () => import('./product-category/product-category.module').then(m => m.ProductCategoryModule) },
  { path: 'products', loadChildren: () => import('./product/product.module').then(m => m.ProductModule) },
  { path: '**', redirectTo: '/modules' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
