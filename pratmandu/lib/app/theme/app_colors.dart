import 'package:flutter/material.dart';

/// Single source of truth for Pratmandu's color palette.
///
/// The brand seed is a warm coral/terracotta close to the red already used
/// throughout the live UI (`#E53935`), so `ColorScheme.fromSeed` produces
/// tones that feel continuous with what users already see instead of
/// clashing with an unrelated accent color.
class AppColors {
  AppColors._();

  // Brand seed
  static const Color seed = Color(0xFFE8533F);

  // Primary Colors - Warm Coral/Terracotta (food-delivery brand)
  static const Color primary = Color(0xFFE8533F);
  static const Color primaryDark = Color(0xFFC9402F);
  static const Color primaryLight = Color(0xFFFF7E68);

  // Secondary Colors
  static const Color secondary = Color(0xFFFFA726);
  static const Color secondaryLight = Color(0xFFFFC166);

  // Accent Colors
  static const Color accent1 = Color(0xFF4ECDC4);
  static const Color accent2 = Color(0xFF8BC34A);
  static const Color accent3 = Color(0xFFFFD166);

  // Neutral Colors
  static const Color background = Color(0xFFFDF8F6);
  static const Color surface = Color(0xFFFFFFFF);
  static const Color surfaceVariant = Color(0xFFF7EFEC);
  static const Color inputFill = Color(0xFFF5F5F5);

  // Text Colors
  static const Color textPrimary = Color(0xFF2D2321);
  static const Color textSecondary = Color(0xFF6B7280);
  static const Color textTertiary = Color(0xFF9CA3AF);
  static const Color textDark = Color(0xFF212121);
  static const Color textMuted = Color(0xFF757575);

  // Border & Divider
  static const Color border = Color(0xFFE9DFDA);
  static const Color divider = Color(0xFFF1E7E2);

  // Status Colors
  static const Color success = Color(0xFF4CAF50);
  static const Color warning = Color(0xFFFFA726);
  static const Color danger = Color(0xFFEF4444);
  static const Color error = Color(0xFFEF4444);
  static const Color info = Color(0xFF3B82F6);

  // Order Status Colors (mirrors backend Order.status enum)
  static const Color orderPending = Color(0xFF9CA3AF);
  static const Color orderPaid = Color(0xFFFFA726);
  static const Color orderPreparing = Color(0xFFFF9800);
  static const Color orderOnTheWay = Color(0xFF3B82F6);
  static const Color orderDelivered = Color(0xFF4CAF50);
  static const Color orderCancelled = Color(0xFFEF4444);

  // White with opacity
  static const Color white90 = Color(0xE6FFFFFF);
  static const Color white80 = Color(0xCCFFFFFF);
  static const Color white50 = Color(0x80FFFFFF);
  static const Color white30 = Color(0x4DFFFFFF);
  static const Color white20 = Color(0x33FFFFFF);

  // Black with opacity
  static const Color black20 = Color(0x33000000);

  // Text secondary with opacity
  static const Color textSecondary60 = Color(0x996B7280);
  static const Color textSecondary50 = Color(0x806B7280);

  // Gradient Colors
  static const LinearGradient primaryGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0xFFE8533F), Color(0xFFC9402F)],
  );

  static const LinearGradient secondaryGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0xFFFFA726), Color(0xFFFFC166)],
  );

  static const LinearGradient accentGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0xFF4ECDC4), Color(0xFF8BC34A)],
  );

  static const LinearGradient backgroundGradient = LinearGradient(
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
    colors: [Color(0xFFFDF8F6), Color(0xFFFFFFFF)],
  );

  // Dark Theme Colors
  static const Color darkBackground = Color(0xFF17110F);
  static const Color darkSurface = Color(0xFF221A17);
  static const Color darkSurfaceVariant = Color(0xFF2C2220);
  static const Color darkInputFill = Color(0xFF291F1C);

  // Dark Text Colors
  static const Color darkTextPrimary = Color(0xFFF1E9E6);
  static const Color darkTextSecondary = Color(0xFFC3B6B0);
  static const Color darkTextTertiary = Color(0xFF8B7F79);

  // Dark Border & Divider
  static const Color darkBorder = Color(0xFF3A2E2A);
  static const Color darkDivider = Color(0xFF302522);

  // Shadows
  static const List<BoxShadow> cardShadow = [
    BoxShadow(color: Color(0x14E8533F), blurRadius: 24, offset: Offset(0, 8)),
  ];

  static const List<BoxShadow> buttonShadow = [
    BoxShadow(color: Color(0x40E8533F), blurRadius: 16, offset: Offset(0, 4)),
  ];

  static const List<BoxShadow> softShadow = [
    BoxShadow(color: Color(0x0A000000), blurRadius: 12, offset: Offset(0, 4)),
  ];

  static const List<BoxShadow> elevatedShadow = [
    BoxShadow(color: black20, blurRadius: 30, offset: Offset(0, 15)),
    BoxShadow(color: white30, blurRadius: 20, offset: Offset(0, 5)),
  ];

  // Dark Theme Shadows
  static const List<BoxShadow> darkCardShadow = [
    BoxShadow(color: Color(0x26000000), blurRadius: 24, offset: Offset(0, 8)),
  ];

  static const List<BoxShadow> darkSoftShadow = [
    BoxShadow(color: Color(0x1A000000), blurRadius: 12, offset: Offset(0, 4)),
  ];

  /// Maps a backend order-status string to a semantic color.
  static Color orderStatusColor(String status) {
    switch (status) {
      case 'delivered':
        return orderDelivered;
      case 'cancelled':
        return orderCancelled;
      case 'preparing':
        return orderPreparing;
      case 'paid':
        return orderPaid;
      case 'pending':
      default:
        return orderPending;
    }
  }
}
