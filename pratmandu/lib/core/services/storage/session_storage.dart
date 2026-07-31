import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

final sessionStorageProvider = Provider<SessionStorage>((ref) => SessionStorage());

/// Persists the logged-in user's auth token + profile fields across app
/// restarts using [FlutterSecureStorage] (encrypted at rest, unlike
/// SharedPreferences).
class SessionStorage {
  static const _tokenKey = 'auth_token';
  static const _idKey = 'auth_id';
  static const _fullnameKey = 'auth_fullname';
  static const _emailKey = 'auth_email';
  static const _roleKey = 'auth_role';
  static const _phoneKey = 'auth_phone';
  static const _addressKey = 'auth_address';

  final FlutterSecureStorage _storage;

  SessionStorage({FlutterSecureStorage? storage})
      : _storage = storage ?? const FlutterSecureStorage();

  Future<void> saveSession({
    required String token,
    required String id,
    required String fullname,
    required String email,
    required String role,
    String phone = '',
    String address = '',
  }) async {
    await Future.wait([
      _storage.write(key: _tokenKey, value: token),
      _storage.write(key: _idKey, value: id),
      _storage.write(key: _fullnameKey, value: fullname),
      _storage.write(key: _emailKey, value: email),
      _storage.write(key: _roleKey, value: role),
      _storage.write(key: _phoneKey, value: phone),
      _storage.write(key: _addressKey, value: address),
    ]);
  }

  Future<Map<String, String>?> readSession() async {
    final token = await _storage.read(key: _tokenKey);
    if (token == null) return null;

    return {
      'token': token,
      'id': await _storage.read(key: _idKey) ?? '',
      'fullname': await _storage.read(key: _fullnameKey) ?? '',
      'email': await _storage.read(key: _emailKey) ?? '',
      'role': await _storage.read(key: _roleKey) ?? 'user',
      'phone': await _storage.read(key: _phoneKey) ?? '',
      'address': await _storage.read(key: _addressKey) ?? '',
    };
  }

  Future<void> clear() async {
    await Future.wait([
      _storage.delete(key: _tokenKey),
      _storage.delete(key: _idKey),
      _storage.delete(key: _fullnameKey),
      _storage.delete(key: _emailKey),
      _storage.delete(key: _roleKey),
      _storage.delete(key: _phoneKey),
      _storage.delete(key: _addressKey),
    ]);
  }
}
