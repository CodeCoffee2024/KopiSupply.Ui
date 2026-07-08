import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ApiResponse,
  PagedData,
} from '../../../shared/models/api-response.model';
import { HttpService } from '../../../shared/services/http.service';
import {
  CreateUserDto,
  UpdatePasswordUserDto,
  UpdateUserDto,
  UserListingFilterDto,
  UserResponseDto,
} from '../dtos/user.dto';

@Injectable({ providedIn: 'root' })
export class UserService extends HttpService {
  private readonly baseUrl = 'user';

  getUsers(
    filter?: UserListingFilterDto,
  ): Observable<PagedData<UserResponseDto>> {
    const params = filter ? filter.toParams() : {};
    return this.get<PagedData<UserResponseDto>>(this.baseUrl + '/getUsers', {
      params,
    });
  }

  getUserById(id: string): Observable<ApiResponse<UserResponseDto>> {
    return this.get<ApiResponse<UserResponseDto>>(`${this.baseUrl}/${id}`);
  }

  createUser(payload: CreateUserDto): Observable<ApiResponse<UserResponseDto>> {
    return this.post<ApiResponse<UserResponseDto>>(this.baseUrl, payload, {
      unwrap: false,
    });
  }

  updateUser(
    id: string,
    payload: UpdateUserDto,
  ): Observable<ApiResponse<UserResponseDto>> {
    return this.put<ApiResponse<UserResponseDto>>(
      `${this.baseUrl}/${id}`,
      payload,
      { unwrap: false },
    );
  }

  changePassword(
    payload: UpdatePasswordUserDto,
  ): Observable<ApiResponse<UserResponseDto>> {
    return this.patch<ApiResponse<UserResponseDto>>(
      `${this.baseUrl}/change-password`,
      payload,
      { unwrap: false },
    );
  }

  deleteUser(id: string): Observable<ApiResponse<void>> {
    return this.delete<ApiResponse<void>>(`${this.baseUrl}/${id}`, {
      unwrap: false,
    });
  }
}
