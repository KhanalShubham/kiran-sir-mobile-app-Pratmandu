import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:pratmandu/app/theme/app_colors.dart';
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
import 'package:pratmandu/features/home/presentation/pages/explore_page.dart';
import 'package:pratmandu/features/menu/presentation/pages/restaurant_detail_page.dart';
import 'package:pratmandu/shared/widgets/app_card.dart';
import 'package:pratmandu/shared/widgets/app_skeleton.dart';
import 'package:pratmandu/shared/widgets/cached_image.dart';
import 'package:pratmandu/shared/widgets/error_state_view.dart';
import 'package:pratmandu/shared/widgets/section_header.dart';

class HomeScreen extends ConsumerStatefulWidget {
  const HomeScreen({super.key});

  @override
  ConsumerState<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends ConsumerState<HomeScreen> {
  bool _isLoading = true;
  String? _errorMessage;
  List<CategoryModel> _categories = [];
  List<RestaurantModel> _restaurants = [];
  List<BannerModel> _banners = [];
  List<AnnouncementModel> _announcements = [];
  final TextEditingController _searchController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _loadData();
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

  String _getGreeting() {
    final hour = DateTime.now().hour;
    if (hour < 12) return 'Good Morning ☀️';
    if (hour < 17) return 'Good Afternoon 🌤️';
    return 'Good Evening 🌙';
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final user = ref.watch(authNotifierProvider).value;
    final cartCount = ref.watch(cartProvider).items.length;
    final userName = user?.fullname.trim().split(' ').first ?? 'Foodie';

    return Scaffold(
      appBar: AppBar(
        elevation: 0,
        titleSpacing: 16,
        title: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: theme.colorScheme.primary.withValues(alpha: 0.12),
                shape: BoxShape.circle,
              ),
              child: Icon(Icons.fastfood_rounded, color: theme.colorScheme.primary, size: 20),
            ),
            const SizedBox(width: 10),
            Text(
              'Pratmandu',
              style: theme.textTheme.titleLarge?.copyWith(
                color: theme.colorScheme.primary,
                fontWeight: FontWeight.w800,
                letterSpacing: 0.2,
              ),
            ),
          ],
        ),
        actions: [
          IconButton(
            onPressed: () {
              Navigator.push(
                context,
                MaterialPageRoute(builder: (_) => const CartPage()),
              );
            },
            icon: Badge(
              isLabelVisible: cartCount > 0,
              label: Text('$cartCount'),
              backgroundColor: theme.colorScheme.primary,
              child: const Icon(Icons.shopping_bag_outlined),
            ),
          ),
          const SizedBox(width: 8),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: _loadData,
        child: _buildBody(theme, userName),
      ),
    );
  }

  Widget _buildBody(ThemeData theme, String userName) {
    if (_isLoading) {
      return _buildSkeleton(theme);
    }

    if (_errorMessage != null) {
      return ErrorStateView(message: _errorMessage!, onRetry: _loadData);
    }

    return ListView(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      children: [
        // ---- Welcoming Header ----
        Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            gradient: LinearGradient(
              colors: [
                theme.colorScheme.primary,
                theme.colorScheme.primary.withValues(alpha: 0.82),
              ],
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
            ),
            borderRadius: BorderRadius.circular(24),
            boxShadow: [
              BoxShadow(
                color: theme.colorScheme.primary.withValues(alpha: 0.3),
                blurRadius: 18,
                offset: const Offset(0, 8),
              ),
            ],
          ),
          child: Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      _getGreeting(),
                      style: theme.textTheme.bodyMedium?.copyWith(
                        color: Colors.white70,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      'Hello, $userName!',
                      style: theme.textTheme.headlineSmall?.copyWith(
                        color: Colors.white,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      'What would you like to eat today?',
                      style: theme.textTheme.bodySmall?.copyWith(
                        color: AppColors.white90,
                      ),
                    ),
                  ],
                ),
              ),
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Colors.white.withValues(alpha: 0.2),
                  shape: BoxShape.circle,
                ),
                child: const Icon(Icons.restaurant_menu_rounded, color: Colors.white, size: 36),
              ),
            ],
          ),
        ).animate().fadeIn(duration: 400.ms).slideY(begin: 0.1, end: 0, duration: 400.ms),

        const SizedBox(height: 18),

        // ---- Announcements ----
        if (_announcements.isNotEmpty)
          ..._announcements.map((a) => _buildAnnouncementTile(theme, a)),

        // ---- Search Trigger Bar ----
        GestureDetector(
          onTap: () {
            Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => const ExplorePage()),
            );
          },
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
            decoration: BoxDecoration(
              color: theme.colorScheme.surfaceContainerHighest.withValues(alpha: 0.6),
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: theme.colorScheme.outlineVariant.withValues(alpha: 0.5)),
            ),
            child: Row(
              children: [
                Icon(Icons.search_rounded, color: theme.colorScheme.primary),
                const SizedBox(width: 12),
                Expanded(
                  child: Text(
                    'Search delicious food or restaurants...',
                    style: theme.textTheme.bodyMedium?.copyWith(
                      color: theme.colorScheme.onSurfaceVariant,
                    ),
                  ),
                ),
                Container(
                  padding: const EdgeInsets.all(6),
                  decoration: BoxDecoration(
                    color: theme.colorScheme.primary.withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Icon(Icons.tune_rounded, color: theme.colorScheme.primary, size: 18),
                ),
              ],
            ),
          ),
        ),

        const SizedBox(height: 22),

        // ---- Banners ----
        if (_banners.isNotEmpty) ...[
          SectionHeader(
            title: 'Special Offers',
            actionLabel: '',
            onActionTap: null,
          ),
          SizedBox(
            height: 145,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              physics: const BouncingScrollPhysics(),
              itemCount: _banners.length,
              separatorBuilder: (_, __) => const SizedBox(width: 12),
              itemBuilder: (context, index) => _buildBannerCard(theme, _banners[index]),
            ),
          ),
          const SizedBox(height: 24),
        ],

        // ---- Categories ----
        SectionHeader(
          title: 'Categories',
          actionLabel: 'See all',
          onActionTap: () {
            Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => const ExplorePage()),
            );
          },
        ),

        SizedBox(
          height: 100,
          child: _categories.isEmpty
              ? Center(
                  child: Text(
                    'No categories available',
                    style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant),
                  ),
                )
              : ListView.separated(
                  scrollDirection: Axis.horizontal,
                  physics: const BouncingScrollPhysics(),
                  itemCount: _categories.length,
                  separatorBuilder: (_, __) => const SizedBox(width: 12),
                  itemBuilder: (context, index) {
                    final category = _categories[index];
                    return _CategoryItemCard(category: category)
                        .animate(delay: (index * 50).ms)
                        .fadeIn()
                        .scale();
                  },
                ),
        ),

        const SizedBox(height: 24),

        // ---- Popular Restaurants ----
        SectionHeader(
          title: 'Popular Restaurants',
          actionLabel: 'View all',
          onActionTap: () {
            Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => const ExplorePage()),
            );
          },
        ),

        if (_restaurants.isEmpty)
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 24),
            child: Center(
              child: Text(
                'No restaurants found',
                style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant),
              ),
            ),
          )
        else
          ..._restaurants.asMap().entries.map((entry) {
            final index = entry.key;
            final restaurant = entry.value;
            return Padding(
              padding: const EdgeInsets.only(bottom: 14),
              child: _RestaurantCardTile(restaurant: restaurant)
                  .animate(delay: (index * 60).ms)
                  .fadeIn(duration: 350.ms)
                  .slideY(begin: 0.06, end: 0),
            );
          }),

        const SizedBox(height: 16),
      ],
    );
  }

  Widget _buildSkeleton(ThemeData theme) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const AppSkeleton(height: 120, borderRadius: 24),
        const SizedBox(height: 20),
        const AppSkeleton(height: 52, borderRadius: 20),
        const SizedBox(height: 24),
        const AppSkeleton(width: 140, height: 20),
        const SizedBox(height: 14),
        const AppSkeleton(height: 140, borderRadius: 18),
        const SizedBox(height: 24),
        const AppSkeleton(width: 140, height: 20),
        const SizedBox(height: 14),
        Row(
          children: List.generate(
            4,
            (_) => const Expanded(
              child: Padding(
                padding: EdgeInsets.symmetric(horizontal: 4),
                child: AppSkeleton(height: 90, borderRadius: 16),
              ),
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildAnnouncementTile(ThemeData theme, AnnouncementModel announcement) {
    final isWarning = announcement.type == 'warning';
    final isSuccess = announcement.type == 'success';
    final color = isWarning
        ? Colors.amber.shade800
        : isSuccess
            ? Colors.green.shade700
            : theme.colorScheme.primary;

    return Container(
      width: double.infinity,
      margin: const EdgeInsets.only(bottom: 14),
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: color.withValues(alpha: 0.25)),
      ),
      child: Row(
        children: [
          Icon(Icons.campaign_rounded, color: color, size: 22),
          const SizedBox(width: 10),
          Expanded(
            child: Text(
              announcement.message,
              style: theme.textTheme.bodyMedium?.copyWith(
                color: color,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildBannerCard(ThemeData theme, BannerModel banner) {
    return Container(
      width: 270,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: [
            theme.colorScheme.secondary,
            theme.colorScheme.primary,
          ],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(20),
        boxShadow: [
          BoxShadow(
            color: theme.colorScheme.primary.withValues(alpha: 0.25),
            blurRadius: 12,
            offset: const Offset(0, 6),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Text(
            banner.title,
            style: const TextStyle(
              color: Colors.white,
              fontSize: 17,
              fontWeight: FontWeight.bold,
            ),
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
          ),
          if (banner.subtitle.isNotEmpty) ...[
            const SizedBox(height: 6),
            Text(
              banner.subtitle,
              style: const TextStyle(color: AppColors.white80, fontSize: 13),
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
            ),
          ],
        ],
      ),
    );
  }
}

class _CategoryItemCard extends StatelessWidget {
  final CategoryModel category;

  const _CategoryItemCard({required this.category});

  static const _iconsByName = {
    'pizza': Icons.local_pizza_rounded,
    'burger': Icons.fastfood_rounded,
    'momo': Icons.rice_bowl_rounded,
    'drinks': Icons.emoji_food_beverage_rounded,
    'meals': Icons.lunch_dining_rounded,
    'bakery': Icons.bakery_dining_rounded,
    'dessert': Icons.icecream_rounded,
  };

  IconData get _icon => _iconsByName[category.name.toLowerCase()] ?? Icons.restaurant_menu_rounded;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return GestureDetector(
      onTap: () {
        Navigator.push(
          context,
          MaterialPageRoute(builder: (_) => const ExplorePage()),
        );
      },
      child: Container(
        width: 82,
        padding: const EdgeInsets.all(10),
        decoration: BoxDecoration(
          color: theme.colorScheme.surfaceContainerHighest.withValues(alpha: 0.7),
          borderRadius: BorderRadius.circular(18),
          border: Border.all(color: theme.colorScheme.outlineVariant.withValues(alpha: 0.4)),
        ),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: theme.colorScheme.primary.withValues(alpha: 0.12),
                shape: BoxShape.circle,
              ),
              child: Icon(_icon, color: theme.colorScheme.primary, size: 24),
            ),
            const SizedBox(height: 8),
            Text(
              category.name,
              style: theme.textTheme.labelMedium?.copyWith(
                fontWeight: FontWeight.w600,
              ),
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              textAlign: TextAlign.center,
            ),
          ],
        ),
      ),
    );
  }
}

class _RestaurantCardTile extends StatelessWidget {
  final RestaurantModel restaurant;

  const _RestaurantCardTile({required this.restaurant});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return AppCard(
      padding: EdgeInsets.zero,
      borderRadius: 20,
      onTap: () {
        Navigator.push(
          context,
          MaterialPageRoute(builder: (_) => RestaurantDetailPage(restaurant: restaurant)),
        );
      },
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          AspectRatio(
            aspectRatio: 2.2,
            child: Stack(
              children: [
                Positioned.fill(
                  child: CachedImage(
                    imageUrl: restaurant.coverImage,
                    fit: BoxFit.cover,
                    borderRadius: 20,
                  ),
                ),
                Positioned(
                  top: 10,
                  right: 10,
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                    decoration: BoxDecoration(
                      color: Colors.black.withValues(alpha: 0.65),
                      borderRadius: BorderRadius.circular(14),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(Icons.star_rounded, color: Colors.amber, size: 16),
                        const SizedBox(width: 4),
                        Text(
                          restaurant.rating.toStringAsFixed(1),
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 13,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(14),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        restaurant.name,
                        style: theme.textTheme.titleMedium?.copyWith(
                          fontWeight: FontWeight.bold,
                        ),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                      const SizedBox(height: 4),
                      Row(
                        children: [
                          Icon(
                            Icons.location_on_outlined,
                            size: 15,
                            color: theme.colorScheme.onSurfaceVariant,
                          ),
                          const SizedBox(width: 3),
                          Expanded(
                            child: Text(
                              restaurant.location,
                              style: theme.textTheme.bodySmall?.copyWith(
                                color: theme.colorScheme.onSurfaceVariant,
                              ),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 8),
                Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: theme.colorScheme.primary.withValues(alpha: 0.1),
                    shape: BoxShape.circle,
                  ),
                  child: Icon(
                    Icons.arrow_forward_ios_rounded,
                    size: 14,
                    color: theme.colorScheme.primary,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
