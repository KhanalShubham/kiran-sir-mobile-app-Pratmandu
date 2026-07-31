import 'package:pratmandu/features/auth/data/models/user_model.dart';

abstract interface class IAuthDataSource {
  Future<UserModel> register({
    required String fullname,
    required String email,
    required String password,
  });

  Future<UserModel> login({
    required String email,
    required String password,
  });

  Future<UserModel> updateProfile({
    String? fullname,
    String? phone,
    String? address,
  });

  Future<void> changePassword({
    required String currentPassword,
    required String newPassword,
  });

  Future<void> deleteAccount(String password);
}
