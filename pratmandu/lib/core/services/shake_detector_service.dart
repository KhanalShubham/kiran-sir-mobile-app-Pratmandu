import 'dart:async';
import 'dart:math';

import 'package:flutter/foundation.dart';
import 'package:sensors_plus/sensors_plus.dart';

/// Callback triggered when a shake gesture is detected.
typedef OnShakeCallback = void Function();

/// Service that listens to device accelerometer events and triggers [onShake]
/// when the total G-force exceeds [shakeThresholdGravity] with a [cooldownDuration]
/// to prevent accidental multiple triggers.
class ShakeDetectorService {
  final OnShakeCallback onShake;
  final double shakeThresholdGravity;
  final Duration cooldownDuration;

  StreamSubscription<UserAccelerometerEvent>? _subscription;
  DateTime? _lastShakeTime;

  ShakeDetectorService({
    required this.onShake,
    this.shakeThresholdGravity = 2.7,
    this.cooldownDuration = const Duration(seconds: 2),
  });

  /// Starts listening to device motion events.
  void startListening() {
    _subscription?.cancel();
    _subscription = userAccelerometerEventStream().listen(
      (UserAccelerometerEvent event) {
        final double gX = event.x / 9.80665;
        final double gY = event.y / 9.80665;
        final double gZ = event.z / 9.80665;

        // Total G-force magnitude calculation
        final double gForce = sqrt(gX * gX + gY * gY + gZ * gZ);

        if (gForce > shakeThresholdGravity) {
          final now = DateTime.now();
          if (_lastShakeTime == null ||
              now.difference(_lastShakeTime!) > cooldownDuration) {
            _lastShakeTime = now;
            onShake();
          }
        }
      },
      onError: (error) {
        if (kDebugMode) {
          print('ShakeDetectorService error: $error');
        }
      },
      cancelOnError: false,
    );
  }

  /// Stops listening to accelerometer events.
  void stopListening() {
    _subscription?.cancel();
    _subscription = null;
  }
}
