import 'package:dartz/dartz.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:pratmandu/core/api/api_client.dart';
import 'package:pratmandu/core/error/exceptions.dart';
import 'package:pratmandu/core/error/failures.dart';
import 'package:pratmandu/core/services/storage/session_storage.dart';
import 'package:pratmandu/features/auth/data/datasources/auth_datasource.dart';
import 'package:pratmandu/features/auth/data/datasources/remote/auth_remote_datasource.dart';
import 'package:pratmandu/features/auth/data/models/user_model.dart';
import 'package:pratmandu/features/auth/domain/repositories/auth_repository.dart';

final authRepositoryProvider = Provider<IAuthRepository>((ref) {
  return AuthRepository(
    authDatasource: ref.read(authRemoteDatasourceProvider),
    sessionStorage: ref.read(sessionStorageProvider),
    apiClient: ref.read(apiClientProvider),
  );
});

class AuthRepository implements IAuthRepository {
  final IAuthDataSource _authDataSource;
  final SessionStorage _sessionStorage;
  final ApiClient _apiClient;

  AuthRepository({
    required IAuthDataSource authDatasource,
    required SessionStorage sessionStorage,
    required ApiClient apiClient,
  })  : _authDataSource = authDatasource,
        _sessionStorage = sessionStorage,
        _apiClient = apiClient;

  @override
  Future<Either<Failure, UserModel>> register({
    required String fullname,
    required String email,
    required String password,
  }) async {
    try {
      final user = await _authDataSource.register(
        fullname: fullname,
        email: email,
        password: password,
      );
      await _persistSession(user);
      return Right(user);
    } on ServerException catch (e) {
      return Left(ApiFailure(message: e.message, statusCode: e.statusCode));
    } catch (e) {
      return Left(ApiFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, UserModel>> login({
    required String email,
    required String password,
  }) async {
    try {
      final user = await _authDataSource.login(email: email, password: password);
      await _persistSession(user);
      return Right(user);
    } on ServerException catch (e) {
      return Left(ApiFailure(message: e.message, statusCode: e.statusCode));
    } catch (e) {
      return Left(ApiFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, UserModel>> getCurrentUser() async {
    final session = await _sessionStorage.readSession();
    if (session == null) {
      return const Left(LocalDatabaseFailure(message: "No user logged in"));
    }

    _apiClient.setToken(session['token']);
    return Right(UserModel(
      id: session['id']!,
      fullname: session['fullname']!,
      email: session['email']!,
      role: session['role']!,
      phone: session['phone'] ?? '',
      address: session['address'] ?? '',
      token: session['token']!,
    ));
  }

  @override
  Future<Either<Failure, bool>> logout() async {
    await _sessionStorage.clear();
    _apiClient.setToken(null);
    return const Right(true);
  }

  @override
  Future<Either<Failure, UserModel>> updateProfile({
    String? fullname,
    String? phone,
    String? address,
  }) async {
    try {
      final updated = await _authDataSource.updateProfile(
        fullname: fullname,
        phone: phone,
        address: address,
      );

      final session = await _sessionStorage.readSession();
      final withToken = UserModel(
        id: updated.id,
        fullname: updated.fullname,
        email: updated.email,
        role: updated.role,
        phone: updated.phone,
        address: updated.address,
        token: session?['token'] ?? '',
      );
      await _persistSession(withToken);
      return Right(withToken);
    } on ServerException catch (e) {
      return Left(ApiFailure(message: e.message, statusCode: e.statusCode));
    } catch (e) {
      return Left(ApiFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, bool>> changePassword({
    required String currentPassword,
    required String newPassword,
  }) async {
    try {
      await _authDataSource.changePassword(
        currentPassword: currentPassword,
        newPassword: newPassword,
      );
      return const Right(true);
    } on ServerException catch (e) {
      return Left(ApiFailure(message: e.message, statusCode: e.statusCode));
    } catch (e) {
      return Left(ApiFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, bool>> deleteAccount(String password) async {
    try {
      await _authDataSource.deleteAccount(password);
      await _sessionStorage.clear();
      _apiClient.setToken(null);
      return const Right(true);
    } on ServerException catch (e) {
      return Left(ApiFailure(message: e.message, statusCode: e.statusCode));
    } catch (e) {
      return Left(ApiFailure(message: e.toString()));
    }
  }

  Future<void> _persistSession(UserModel user) async {
    _apiClient.setToken(user.token);
    await _sessionStorage.saveSession(
      token: user.token,
      id: user.id,
      fullname: user.fullname,
      email: user.email,
      role: user.role,
      phone: user.phone,
      address: user.address,
    );
  }
}
