import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:sensors_plus/sensors_plus.dart';

/// Callback triggered when a step milestone is reached.
/// [totalSteps] is the total step count since the service started.
typedef OnStepMilestoneCallback = void Function(int totalSteps);

/// Service that counts device steps using the accelerometer and
/// calls [onMilestone] every time the user reaches a multiple of [milestoneEvery] steps.
///
/// Since `sensors_plus` does not expose a dedicated pedometer stream,
/// we detect steps by counting peaks in the vertical (Y-axis) acceleration
/// signal — a common lightweight step-detection algorithm.
class StepCounterService {
  final OnStepMilestoneCallback onMilestone;
  final int milestoneEvery;

  StreamSubscription<AccelerometerEvent>? _subscription;

  // Step-detection state
  int _stepCount = 0;
  double _lastMagnitude = 0;
  bool _ascending = false;
  static const double _peakThreshold = 11.5; // m/s² threshold for a step peak
  DateTime? _lastStepTime;
  static const Duration _minStepInterval = Duration(milliseconds: 300);

  StepCounterService({
    required this.onMilestone,
    this.milestoneEvery = 10,
  });

  int get stepCount => _stepCount;

  /// Starts listening to accelerometer and counting steps.
  void startListening() {
    _subscription?.cancel();
    _stepCount = 0;
    _lastMagnitude = 0;
    _ascending = false;

    _subscription = accelerometerEventStream(
      samplingPeriod: SensorInterval.normalInterval,
    ).listen(
      (AccelerometerEvent event) {
        // Compute magnitude of the acceleration vector
        final magnitude =
            (event.x * event.x + event.y * event.y + event.z * event.z);
        final mag = magnitude.isFinite ? magnitude : 0.0;
        final sqrtMag = _sqrt(mag);

        // Simple peak detection: detect rising → falling transition above threshold
        if (_ascending && sqrtMag < _lastMagnitude && _lastMagnitude > _peakThreshold) {
          // This is a falling edge after a peak — count it as a step
          final now = DateTime.now();
          if (_lastStepTime == null ||
              now.difference(_lastStepTime!) > _minStepInterval) {
            _lastStepTime = now;
            _stepCount++;

            if (_stepCount % milestoneEvery == 0) {
              onMilestone(_stepCount);
            }
          }
        }

        _ascending = sqrtMag > _lastMagnitude;
        _lastMagnitude = sqrtMag;
      },
      onError: (error) {
        if (kDebugMode) {
          print('StepCounterService error: $error');
        }
      },
      cancelOnError: false,
    );
  }

  /// Stops listening.
  void stopListening() {
    _subscription?.cancel();
    _subscription = null;
  }

  static double _sqrt(double value) {
    if (value <= 0) return 0;
    // Newton's method for square root (avoiding dart:math import)
    double x = value;
    double y = 1;
    const double e = 0.00001;
    while (x - y > e) {
      x = (x + y) / 2;
      y = value / x;
    }
    return x;
  }
}
