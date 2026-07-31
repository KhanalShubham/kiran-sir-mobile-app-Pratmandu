import 'package:flutter/material.dart';
import 'package:shimmer/shimmer.dart';

/// Shimmer-wrapped placeholder box, plus a couple of reusable presets
/// (list-tile / card skeletons) for loading states across the app.
class AppSkeleton extends StatelessWidget {
  final double width;
  final double height;
  final double borderRadius;

  const AppSkeleton({
    super.key,
    this.width = double.infinity,
    this.height = 16,
    this.borderRadius = 8,
  });

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final baseColor = isDark ? Colors.grey.shade800 : Colors.grey.shade300;
    final highlightColor = isDark ? Colors.grey.shade700 : Colors.grey.shade100;

    return Shimmer.fromColors(
      baseColor: baseColor,
      highlightColor: highlightColor,
      child: Container(
        width: width,
        height: height,
        decoration: BoxDecoration(
          color: baseColor,
          borderRadius: BorderRadius.circular(borderRadius),
        ),
      ),
    );
  }
}

/// Skeleton for a horizontal list tile: leading avatar/thumbnail + two
/// text lines (e.g. a restaurant or order row while data loads).
class AppListTileSkeleton extends StatelessWidget {
  const AppListTileSkeleton({super.key});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        children: [
          const AppSkeleton(width: 56, height: 56, borderRadius: 12),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: const [
                AppSkeleton(width: double.infinity, height: 14),
                SizedBox(height: 8),
                AppSkeleton(width: 120, height: 12),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// Skeleton for a card-style tile: image block on top + a couple of text
/// lines below (e.g. a menu-item or restaurant card grid while loading).
class AppCardSkeleton extends StatelessWidget {
  final double imageHeight;

  const AppCardSkeleton({super.key, this.imageHeight = 120});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        AppSkeleton(height: imageHeight, borderRadius: 16),
        const SizedBox(height: 10),
        const AppSkeleton(width: double.infinity, height: 14),
        const SizedBox(height: 6),
        const AppSkeleton(width: 80, height: 12),
      ],
    );
  }
}
