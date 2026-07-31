import 'dart:io';

import 'package:flutter/foundation.dart' show kIsWeb;

class AppConstants {
  AppConstants._();

  static const int backendPort = 5000;

  /// The dev machine's LAN IP running `backend/`. A real phone (not an
  /// emulator) can only reach the backend over Wi-Fi at this address —
  /// `10.0.2.2`/`localhost` only work from an emulator/simulator on the same
  /// machine. Update this if the host machine reconnects to a different
  /// network and gets a new IP (check with `ipconfig`), or override per-run
  /// with `flutter run --dart-define=API_HOST=<ip>`.
  static const String _lanHost = '192.168.1.68';

  static const String _hostOverride = String.fromEnvironment('API_HOST');

  static String get baseUrl {
    if (_hostOverride.isNotEmpty) {
      return 'http://$_hostOverride:$backendPort/api';
    }
    if (kIsWeb) return 'http://localhost:$backendPort/api';
    if (Platform.isAndroid) return 'http://$_lanHost:$backendPort/api';
    return 'http://localhost:$backendPort/api';
  }
}
