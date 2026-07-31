import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:pratmandu/features/auth/data/models/user_model.dart';
import 'package:pratmandu/features/auth/data/repositories/auth_repository.dart';

/// [UserModel] already carries everything the app needs for a logged-in
/// session (id, fullname, email, role, phone, address, token), so this
/// notifier reuses it directly instead of introducing a parallel `AuthUser`
/// type. `isAdmin` is added here as a convenience getter used by the router
/// guard.
extension UserModelRole on UserModel {
  bool get isAdmin => role == 'admin';
}

/// Global, app-wide session state. `build()` delegates to
/// [IAuthRepository.getCurrentUser] (which itself reads [SessionStorage])
/// so the "is there a logged-in user" logic lives in exactly one place.
class AuthNotifier extends AsyncNotifier<UserModel?> {
  @override
  Future<UserModel?> build() => _readCurrentUser();

  Future<UserModel?> _readCurrentUser() async {
    final repo = ref.read(authRepositoryProvider);
    final result = await repo.getCurrentUser();
    return result.fold((_) => null, (user) => user);
  }

  /// Re-reads the session from storage. Call this after a successful
  /// login/register/profile update so every listener picks up the change.
  Future<void> refresh() async {
    state = const AsyncLoading();
    state = await AsyncValue.guard(_readCurrentUser);
  }

  /// Clears the session (storage + in-memory state). Call this on logout.
  Future<void> clear() async {
    final repo = ref.read(authRepositoryProvider);
    await repo.logout();
    state = const AsyncData(null);
  }
}

final authNotifierProvider = AsyncNotifierProvider<AuthNotifier, UserModel?>(
  AuthNotifier.new,
);
