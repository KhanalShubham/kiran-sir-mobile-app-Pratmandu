import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

// ====================== SHARED PREFERENCES PROVIDER ======================

/// Provides the singleton [SharedPreferences] instance.
///
/// Must be overridden in `main.dart` (with the resolved instance from
/// `SharedPreferences.getInstance()`) before `runApp()` — reading it without
/// an override throws so misuse fails fast instead of silently no-oping.
final sharedPrefsProvider = Provider<SharedPreferences>((ref) {
  throw UnimplementedError('sharedPrefsProvider must be overridden in main.dart');
});
