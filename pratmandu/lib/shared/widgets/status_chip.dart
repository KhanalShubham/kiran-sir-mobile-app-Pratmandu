import 'package:flutter/material.dart';

import 'package:pratmandu/app/theme/app_colors.dart';

/// Colored chip for an order status string.
///
/// Mirrors the backend `Order.status` enum
/// (`backend/src/models/Order.js`): pending, paid, preparing, delivered,
/// cancelled.
class StatusChip extends StatelessWidget {
  final String status;

  const StatusChip({super.key, required this.status});

  String get _label {
    switch (status) {
      case 'pending':
        return 'Pending';
      case 'paid':
        return 'Paid';
      case 'preparing':
        return 'Preparing';
      case 'delivered':
        return 'Delivered';
      case 'cancelled':
        return 'Cancelled';
      default:
        return status;
    }
  }

  @override
  Widget build(BuildContext context) {
    final color = AppColors.orderStatusColor(status);

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.12),
        borderRadius: BorderRadius.circular(20),
      ),
      child: Text(
        _label,
        style: Theme.of(context).textTheme.labelMedium?.copyWith(
              color: color,
              fontWeight: FontWeight.w600,
            ),
      ),
    );
  }
}
