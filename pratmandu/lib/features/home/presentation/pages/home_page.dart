import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:pratmandu/features/announcements/data/datasources/announcement_remote_datasource.dart';
import 'package:pratmandu/features/announcements/data/models/announcement_model.dart';
import 'package:pratmandu/features/auth/presentation/state/auth_notifier.dart';
import 'package:pratmandu/features/banners/data/datasources/banner_remote_datasource.dart';
import 'package:pratmandu/features/banners/data/models/banner_model.dart';
import 'package:pratmandu/features/cart/presentation/pages/cart_page.dart';
import 'package:pratmandu/features/cart/presentation/state/cart_notifier.dart';
import 'package:pratmandu/features/home/data/models/category_model.dart';
import 'package:pratmandu/features/home/data/models/restaurant_model.dart';
import 'package:pratmandu/features/home/data/repositories/home_repository.dart';
import 'package:pratmandu/features/menu/presentation/pages/restaurant_detail_page.dart';
import 'package:pratmandu/shared/widgets/app_skeleton.dart';
import 'package:pratmandu/shared/widgets/cached_image.dart';
import 'package:pratmandu/shared/widgets/empty_state_view.dart';
import 'package:pratmandu/shared/widgets/error_state_view.dart';
import 'package:pratmandu/shared/widgets/section_header.dart';

/// Redesigned Home tab.
///
/// This is a visual/UX redesign only: it reuses the exact same data layer
/// as the old `screens/home_screen.dart` (`homeRepositoryProvider`, the
/// banner/announcement remote datasources) - no new endpoints, no changed
/// request shapes. What's new is presentation: a personalized greeting,
/// a banner carousel, animated category chips, "Recommended"/"Popular"
/// groupings of the already-fetched restaurant list, a working client-side
/// search filter, and skeleton/empty/error states via the shared widgets.
class HomePage extends ConsumerStatefulWidget {
  const HomePage({super.key});

  @override
  ConsumerState<HomePage> createState() => _HomePageState();
}

class _HomePageState extends ConsumerState<HomePage> {
  bool _isLoading = true;
  String? _errorMessage;
  List<CategoryModel> _categories = [];
  List<RestaurantModel> _restaurants = [];
  List<BannerModel> _banners = [];
  List<AnnouncementModel> _announcements = [];

  final TextEditingController _searchController = TextEditingController();
  String _searchQuery = '';

  @override
  void initState() {
    super.initState();
    _loadData();
    _searchController.addListener(() {
      setState(() => _searchQuery = _searchController.text.trim().toLowerCase());
    });
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _loadData() async {
    setState(() {
      _isLoading = true;
      _errorMessage = null;
    });

    final homeRepo = ref.read(homeRepositoryProvider);
    final bannerDatasource = ref.read(bannerRemoteDatasourceProvider);
    final announcementDatasource = ref.read(announcementRemoteDatasourceProvider);

    final categoriesResult = await homeRepo.getCategories();
    final restaurantsResult = await homeRepo.getRestaurants();
    final bannersResult = await bannerDatasource.getActiveBanners();
    final announcementsResult = await announcementDatasource.getActiveAnnouncements();

    if (!mounted) return;

    final error = categoriesResult.fold((f) => f.message, (_) => null) ??
        restaurantsResult.fold((f) => f.message, (_) => null);

    setState(() {
      _isLoading = false;
      _errorMessage = error;
      _categories = categoriesResult.fold((_) => [], (list) => list);
      _restaurants = restaurantsResult.fold((_) => [], (list) => list);
      _banners = bannersResult.fold((_) => [], (list) => list);
      _announcements = announcementsResult.fold((_) => [], (list) => list);
    });
  }

  String get _greeting {
    final hour = DateTime.now().hour;
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }

  String _firstName(String? fullname) {
    final trimmed = fullname?.trim() ?? '';
    if (trimmed.isEmpty) return 'there';
    return trimmed.split(RegExp(r'\s+')).first;
  }

  List<RestaurantModel> get _filteredRestaurants {
    if (_searchQuery.isEmpty) return _restaurants;
    return _restaurants
        .where((r) => r.name.toLowerCase().contains(_searchQuery))
        .toList();
  }

  @override
  Widget build(BuildContext context) {
    final cartCount = ref.watch(cartProvider).items.length;
    final authState = ref.watch(authNotifierProvider);
    final firstName = _firstName(authState.value?.fullname);
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(
        elevation: 0,
        title: Text(
          'Pratmandu',
          style: theme.textTheme.titleLarge?.copyWith(
            color: theme.colorScheme.primary,
            fontWeight: FontWeight.bold,
          ),
        ),
        actions: [
          Stack(
            alignment: Alignment.center,
            children: [
              IconButton(
                onPressed: () {
                  Navigator.push(
                    context,
                    MaterialPageRoute(builder: (_) => const CartPage()),
                  );
                },
                icon: const Icon(Icons.shopping_cart_outlined),
              ),
              if (cartCount > 0)
                Positioned(
                  top: 8,
                  right: 8,
                  child: Container(
                    padding: const EdgeInsets.all(3),
                    decoration: BoxDecoration(
                      color: theme.colorScheme.primary,
                      shape: BoxShape.circle,
                    ),
                    constraints: const BoxConstraints(minWidth: 16, minHeight: 16),
                    child: Text(
                      '$cartCount',
                      textAlign: TextAlign.center,
                      style: TextStyle(color: theme.colorScheme.onPrimary, fontSize: 10),
                    ),
                  ),
                ),
            ],
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: _loadData,
        child: _buildBody(theme, firstName),
      ),
    );
  }

  Widget _buildBody(ThemeData theme, String firstName) {
    if (_isLoading) return _buildLoadingSkeleton();

    if (_errorMessage != null) {
      return ListView(
        children: [
          const SizedBox(height: 80),
          ErrorStateView(message: _errorMessage!, onRetry: _loadData),
        ],
      );
    }

    final filtered = _filteredRestaurants;
    final isSearching = _searchQuery.isNotEmpty;

    // Purely presentational grouping of the already-fetched restaurant
    // list - no extra backend calls. "Recommended" takes the first half,
    // "Popular" takes the remainder shown in reverse order.
    final recommendedCount = (filtered.length / 2).ceil();
    final recommended = filtered.take(recommendedCount).toList();
    final popular = filtered.skip(recommendedCount).toList().reversed.toList();

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 24),
      children: [
        Text(
          '$_greeting, $firstName',
          style: theme.textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.bold),
        ).animate().fadeIn(duration: 300.ms).slideY(begin: 0.1, end: 0),
        const SizedBox(height: 4),
        Text(
          'What would you like to eat today?',
          style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant),
        ),
        const SizedBox(height: 16),

        if (_announcements.isNotEmpty) ..._announcements.map(_announcementStrip),

        _searchField(theme),

        if (_banners.isNotEmpty && !isSearching) ...[
          const SizedBox(height: 20),
          _bannerCarousel(),
        ],

        const SizedBox(height: 24),

        if (_categories.isNotEmpty && !isSearching) ...[
          const SectionHeader(title: 'Categories'),
          const SizedBox(height: 8),
          _categoryChips(theme),
          const SizedBox(height: 24),
        ],

        if (filtered.isEmpty)
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 40),
            child: EmptyStateView(
              icon: isSearching ? Icons.search_off_rounded : Icons.storefront_outlined,
              title: isSearching ? 'No restaurants match "$_searchQuery"' : 'No restaurants yet',
              subtitle: isSearching ? 'Try a different search term.' : null,
            ),
          )
        else if (isSearching) ...[
          SectionHeader(title: 'Search results (${filtered.length})'),
          const SizedBox(height: 8),
          ..._restaurantCards(filtered),
        ] else ...[
          if (recommended.isNotEmpty) ...[
            const SectionHeader(title: 'Recommended for you'),
            const SizedBox(height: 8),
            ..._restaurantCards(recommended),
            const SizedBox(height: 24),
          ],
          if (popular.isNotEmpty) ...[
            const SectionHeader(title: 'Popular Restaurants'),
            const SizedBox(height: 8),
            ..._restaurantCards(popular),
          ],
        ],
      ],
    );
  }

  Widget _buildLoadingSkeleton() {
    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 24),
      children: [
        const AppSkeleton(width: 220, height: 28),
        const SizedBox(height: 12),
        const AppSkeleton(height: 48, borderRadius: 14),
        const SizedBox(height: 20),
        const AppSkeleton(height: 140, borderRadius: 16),
        const SizedBox(height: 24),
        SizedBox(
          height: 90,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            itemCount: 5,
            separatorBuilder: (_, __) => const SizedBox(width: 12),
            itemBuilder: (_, __) => const SizedBox(
              width: 80,
              child: AppSkeleton(height: 80, borderRadius: 14),
            ),
          ),
        ),
        const SizedBox(height: 24),
        ...List.generate(
          3,
          (_) => const Padding(
            padding: EdgeInsets.only(bottom: 12),
            child: AppListTileSkeleton(),
          ),
        ),
      ],
    );
  }

  Widget _searchField(ThemeData theme) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16),
      decoration: BoxDecoration(
        color: theme.colorScheme.surfaceContainerHighest,
        borderRadius: BorderRadius.circular(14),
      ),
      child: TextField(
        controller: _searchController,
        decoration: InputDecoration(
          hintText: 'Search restaurants',
          border: InputBorder.none,
          icon: const Icon(Icons.search),
          suffixIcon: _searchQuery.isEmpty
              ? null
              : IconButton(
                  icon: const Icon(Icons.close, size: 18),
                  onPressed: () => _searchController.clear(),
                ),
        ),
      ),
    );
  }

  Widget _announcementStrip(AnnouncementModel announcement) {
    final theme = Theme.of(context);
    final colors = {
      'info': theme.colorScheme.primary,
      'warning': Colors.orange,
      'success': Colors.green,
    };
    final color = colors[announcement.type] ?? theme.colorScheme.primary;

    return Container(
      width: double.infinity,
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(10),
      ),
      child: Row(
        children: [
          Icon(Icons.campaign_outlined, color: color, size: 16),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              announcement.message,
              style: theme.textTheme.bodySmall?.copyWith(color: color),
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
            ),
          ),
        ],
      ),
    );
  }

  Widget _bannerCarousel() {
    return SizedBox(
      height: 140,
      child: PageView.builder(
        controller: PageController(viewportFraction: 0.88),
        itemCount: _banners.length,
        itemBuilder: (context, index) => Padding(
          padding: const EdgeInsets.only(right: 8),
          child: _bannerCard(_banners[index]),
        ),
      ),
    );
  }

  Widget _bannerCard(BannerModel banner) {
    final theme = Theme.of(context);
    final hasImage = banner.image.trim().isNotEmpty;

    return ClipRRect(
      borderRadius: BorderRadius.circular(16),
      child: Stack(
        fit: StackFit.expand,
        children: [
          if (hasImage)
            CachedImage(imageUrl: banner.image, width: double.infinity, height: 140)
          else
            Container(color: theme.colorScheme.primary),
          Container(
            decoration: BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.centerLeft,
                end: Alignment.centerRight,
                colors: [Colors.black.withValues(alpha: 0.55), Colors.black.withValues(alpha: 0.05)],
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Text(
                  banner.title,
                  style: theme.textTheme.titleMedium?.copyWith(
                    color: Colors.white,
                    fontWeight: FontWeight.bold,
                  ),
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                ),
                if (banner.subtitle.isNotEmpty) ...[
                  const SizedBox(height: 6),
                  Text(
                    banner.subtitle,
                    style: theme.textTheme.bodySmall?.copyWith(color: Colors.white70),
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
    ).animate().fadeIn(duration: 300.ms);
  }

  Widget _categoryChips(ThemeData theme) {
    return SizedBox(
      height: 90,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        itemCount: _categories.length,
        separatorBuilder: (_, __) => const SizedBox(width: 12),
        itemBuilder: (context, index) {
          final category = _categories[index];
          return _CategoryChip(label: category.name)
              .animate()
              .fadeIn(duration: 250.ms, delay: (index * 40).ms)
              .slideX(begin: 0.15, end: 0, duration: 250.ms, delay: (index * 40).ms);
        },
      ),
    );
  }

  List<Widget> _restaurantCards(List<RestaurantModel> restaurants) {
    return List.generate(restaurants.length, (index) {
      final restaurant = restaurants[index];
      return Padding(
        padding: const EdgeInsets.only(bottom: 12),
        child: _RestaurantCard(restaurant: restaurant)
            .animate()
            .fadeIn(duration: 300.ms, delay: (index * 50).ms)
            .slideY(begin: 0.08, end: 0, duration: 300.ms, delay: (index * 50).ms),
      );
    });
  }
}

class _CategoryChip extends StatelessWidget {
  final String label;

  const _CategoryChip({required this.label});

  static const _iconsByName = {
    'pizza': Icons.local_pizza,
    'burger': Icons.fastfood,
    'momo': Icons.rice_bowl,
    'drinks': Icons.emoji_food_beverage,
    'meals': Icons.lunch_dining,
  };

  IconData get _icon => _iconsByName[label.toLowerCase()] ?? Icons.restaurant_menu;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Container(
      width: 80,
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: theme.colorScheme.surfaceContainerHighest,
        borderRadius: BorderRadius.circular(14),
      ),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(_icon, color: theme.colorScheme.primary),
          const SizedBox(height: 6),
          Text(
            label,
            style: theme.textTheme.labelSmall,
            overflow: TextOverflow.ellipsis,
          ),
        ],
      ),
    );
  }
}

class _RestaurantCard extends StatelessWidget {
  final RestaurantModel restaurant;

  const _RestaurantCard({required this.restaurant});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return GestureDetector(
      onTap: () {
        Navigator.push(
          context,
          MaterialPageRoute(builder: (_) => RestaurantDetailPage(restaurant: restaurant)),
        );
      },
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: theme.colorScheme.surfaceContainerHighest,
          borderRadius: BorderRadius.circular(14),
        ),
        child: Row(
          children: [
            CachedImage(
              imageUrl: restaurant.coverImage,
              width: 60,
              height: 60,
              borderRadius: 12,
            ),
            const SizedBox(width: 15),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    restaurant.name,
                    style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.bold),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                  Text(
                    restaurant.location,
                    style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ],
              ),
            ),
            Row(
              children: [
                const Icon(Icons.star, color: Colors.orange, size: 18),
                const SizedBox(width: 4),
                Text(restaurant.rating.toStringAsFixed(1)),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
