import 'package:dartz/dartz.dart';
import 'package:pratmandu/core/error/failures.dart';
import 'package:pratmandu/features/auth/data/models/user_model.dart';

abstract interface class IAuthRepository {
  Future<Either<Failure, UserModel>> register({
    required String fullname,
    required String email,
    required String password,
  });

  Future<Either<Failure, UserModel>> login({
    required String email,
    required String password,
  });

  Future<Either<Failure, UserModel>> getCurrentUser();

  Future<Either<Failure, bool>> logout();

  Future<Either<Failure, UserModel>> updateProfile({
    String? fullname,
    String? phone,
    String? address,
  });

  Future<Either<Failure, bool>> changePassword({
    required String currentPassword,
    required String newPassword,
  });

  Future<Either<Failure, bool>> deleteAccount(String password);
}
