import 'package:flutter/material.dart';

import 'package:pratmandu/app/theme/app_colors.dart';

/// Consolidated snackbar helpers (replaces `core/utils/snackbar_utils.dart`,
/// which had no callers left in the codebase).
class AppSnackbar {
  AppSnackbar._();

  static void success(BuildContext context, String message) {
    _show(context, message, backgroundColor: AppColors.success, icon: Icons.check_circle_outline_rounded);
  }

  static void error(BuildContext context, String message) {
    _show(context, message, backgroundColor: AppColors.danger, icon: Icons.error_outline_rounded);
  }

  static void info(BuildContext context, String message) {
    _show(context, message, backgroundColor: AppColors.primary, icon: Icons.info_outline_rounded);
  }

  static void warning(BuildContext context, String message) {
    _show(context, message, backgroundColor: AppColors.warning, icon: Icons.warning_amber_rounded);
  }

  static void _show(
    BuildContext context,
    String message, {
    required Color backgroundColor,
    required IconData icon,
  }) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Row(
          children: [
            Icon(icon, color: Colors.white, size: 24),
            const SizedBox(width: 12),
            Expanded(
              child: Text(
                message,
                style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w500, color: Colors.white),
              ),
            ),
          ],
        ),
        backgroundColor: backgroundColor,
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        margin: const EdgeInsets.all(16),
        duration: const Duration(seconds: 2),
      ),
    );
  }
}
