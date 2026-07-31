import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';

import 'app_skeleton.dart';

/// Wraps [CachedNetworkImage] with a shimmer placeholder and a graceful
/// fallback for when a model doesn't have a real image URL yet
/// (`RestaurantModel.coverImage`, `MenuItemModel.image`, `BannerModel.image`
/// are all plain strings that can be empty in seed/placeholder data).
class CachedImage extends StatelessWidget {
  final String? imageUrl;
  final double? width;
  final double? height;
  final BoxFit fit;
  final double borderRadius;

  /// Local asset shown when [imageUrl] is null/empty or fails to load.
  final String fallbackAsset;

  const CachedImage({
    super.key,
    required this.imageUrl,
    this.width,
    this.height,
    this.fit = BoxFit.cover,
    this.borderRadius = 0,
    this.fallbackAsset = 'assets/images/logo.png',
  });

  @override
  Widget build(BuildContext context) {
    final radius = BorderRadius.circular(borderRadius);
    final hasUrl = imageUrl != null && imageUrl!.trim().isNotEmpty;

    return ClipRRect(
      borderRadius: radius,
      child: hasUrl
          ? CachedNetworkImage(
              imageUrl: imageUrl!,
              width: width,
              height: height,
              fit: fit,
              placeholder: (context, url) => AppSkeleton(
                width: width ?? double.infinity,
                height: height ?? double.infinity,
                borderRadius: 0,
              ),
              errorWidget: (context, url, error) => _fallback(context),
            )
          : _fallback(context),
    );
  }

  Widget _fallback(BuildContext context) {
    return Container(
      width: width,
      height: height,
      color: Theme.of(context).colorScheme.surfaceContainerHighest,
      alignment: Alignment.center,
      child: Image.asset(
        fallbackAsset,
        width: (width ?? 48) * 0.5,
        height: (height ?? 48) * 0.5,
        fit: BoxFit.contain,
        errorBuilder: (context, error, stackTrace) => Icon(
          Icons.broken_image_outlined,
          color: Theme.of(context).colorScheme.onSurfaceVariant,
          size: 32,
        ),
      ),
    );
  }
}
