import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:pratmandu/core/api/api_client.dart';
import 'package:pratmandu/core/api/api_endpoints.dart';
import 'package:pratmandu/features/auth/data/datasources/auth_datasource.dart';
import 'package:pratmandu/features/auth/data/models/user_model.dart';

final authRemoteDatasourceProvider = Provider<IAuthDataSource>((ref) {
  return AuthRemoteDatasource(ref.read(apiClientProvider));
});

class AuthRemoteDatasource implements IAuthDataSource {
  final ApiClient _client;

  AuthRemoteDatasource(this._client);

  @override
  Future<UserModel> register({
    required String fullname,
    required String email,
    required String password,
  }) async {
    final json = await _client.post(ApiEndpoints.register, body: {
      'fullname': fullname,
      'email': email,
      'password': password,
    });
    return UserModel.fromJson(
      json['user'] as Map<String, dynamic>,
      token: json['token'] as String,
    );
  }

  @override
  Future<UserModel> login({
    required String email,
    required String password,
  }) async {
    final json = await _client.post(ApiEndpoints.login, body: {
      'email': email,
      'password': password,
    });
    return UserModel.fromJson(
      json['user'] as Map<String, dynamic>,
      token: json['token'] as String,
    );
  }

  @override
  Future<UserModel> updateProfile({
    String? fullname,
    String? phone,
    String? address,
  }) async {
    final json = await _client.patch(ApiEndpoints.me, body: {
      if (fullname != null) 'fullname': fullname,
      if (phone != null) 'phone': phone,
      if (address != null) 'address': address,
    });
    return UserModel.fromJson(json['user'] as Map<String, dynamic>);
  }

  @override
  Future<void> changePassword({
    required String currentPassword,
    required String newPassword,
  }) async {
    await _client.patch('${ApiEndpoints.me}/password', body: {
      'currentPassword': currentPassword,
      'newPassword': newPassword,
    });
  }

  @override
  Future<void> deleteAccount(String password) async {
    await _client.delete(ApiEndpoints.me, body: {'password': password});
  }
}
