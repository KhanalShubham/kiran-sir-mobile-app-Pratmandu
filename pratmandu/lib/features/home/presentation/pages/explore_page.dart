import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:pratmandu/features/home/data/models/category_model.dart';
import 'package:pratmandu/features/home/data/models/restaurant_model.dart';
import 'package:pratmandu/features/home/data/repositories/home_repository.dart';
import 'package:pratmandu/features/menu/presentation/pages/restaurant_detail_page.dart';
import 'package:pratmandu/shared/widgets/app_card.dart';
import 'package:pratmandu/shared/widgets/app_skeleton.dart';
import 'package:pratmandu/shared/widgets/cached_image.dart';
import 'package:pratmandu/shared/widgets/empty_state_view.dart';
import 'package:pratmandu/shared/widgets/error_state_view.dart';
import 'package:pratmandu/shared/widgets/section_header.dart';

enum _SortOption { nameAsc, nameDesc, ratingDesc }

extension on _SortOption {
  String get label {
    switch (this) {
      case _SortOption.nameAsc:
        return 'Name A-Z';
      case _SortOption.nameDesc:
        return 'Name Z-A';
      case _SortOption.ratingDesc:
        return 'Top rated';
    }
  }
}

class ExplorePage extends ConsumerStatefulWidget {
  const ExplorePage({super.key});

  @override
  ConsumerState<ExplorePage> createState() => _ExplorePageState();
}

class _ExplorePageState extends ConsumerState<ExplorePage> {
  bool _isLoading = true;
  String? _error;
  List<RestaurantModel> _restaurants = [];
  List<CategoryModel> _categories = [];

  final TextEditingController _searchController = TextEditingController();
  String _query = '';
  String? _selectedCategory;
  _SortOption _sort = _SortOption.nameAsc;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    final repo = ref.read(homeRepositoryProvider);
    final results = await Future.wait([
      repo.getRestaurants(),
      repo.getCategories(),
    ]);
    if (!mounted) return;

    final restaurantsResult =
        results[0] as dynamic; // Either<Failure, List<RestaurantModel>>
    final categoriesResult =
        results[1] as dynamic; // Either<Failure, List<CategoryModel>>

    setState(() {
      _isLoading = false;
      _error = restaurantsResult.fold((f) => f.message, (_) => null);
      _restaurants = restaurantsResult.fold((_) => <RestaurantModel>[], (list) => list);
      _categories = categoriesResult.fold((_) => <CategoryModel>[], (list) => list);
    });
  }

  void _clearFilters() {
    setState(() {
      _query = '';
      _searchController.clear();
      _selectedCategory = null;
    });
  }

  void _applyTrendingSearch(String term) {
    setState(() {
      _query = term;
      _searchController.text = term;
    });
  }

  List<RestaurantModel> get _filteredRestaurants {
    final filtered = _restaurants.where((r) {
      final matchesQuery = _query.isEmpty ||
          r.name.toLowerCase().contains(_query.toLowerCase()) ||
          r.location.toLowerCase().contains(_query.toLowerCase());
      final matchesCategory = _selectedCategory == null ||
          r.name.toLowerCase().contains(_selectedCategory!.toLowerCase());
      return matchesQuery && matchesCategory;
    }).toList();

    switch (_sort) {
      case _SortOption.nameAsc:
        filtered.sort((a, b) => a.name.toLowerCase().compareTo(b.name.toLowerCase()));
        break;
      case _SortOption.nameDesc:
        filtered.sort((a, b) => b.name.toLowerCase().compareTo(a.name.toLowerCase()));
        break;
      case _SortOption.ratingDesc:
        filtered.sort((a, b) => b.rating.compareTo(a.rating));
        break;
    }

    return filtered;
  }

  /// A few plausible trending terms, derived from fetched category names
  /// where available; falls back to common cuisine/dish names otherwise.
  List<String> get _trendingSearches {
    if (_categories.isNotEmpty) {
      return _categories.take(6).map((c) => c.name).where((n) => n.isNotEmpty).toList();
    }
    return const ['Momo', 'Chowmein', 'Pizza', 'Sekuwa', 'Dal Bhat'];
  }

  List<RestaurantModel> get _topRated {
    final list = List<RestaurantModel>.from(_restaurants)
      ..sort((a, b) => b.rating.compareTo(a.rating));
    return list.take(8).toList();
  }

  List<RestaurantModel> get _newlyAdded {
    return _restaurants.take(8).toList();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Explore'),
      ),
      body: RefreshIndicator(
        onRefresh: _load,
        child: _buildBody(theme),
      ),
    );
  }

  Widget _buildBody(ThemeData theme) {
    if (_isLoading) {
      return _buildSkeletonList();
    }

    if (_error != null) {
      return ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        children: [
          SizedBox(height: MediaQuery.of(context).size.height * 0.15),
          ErrorStateView(message: _error!, onRetry: _load),
        ],
      );
    }

    final restaurants = _filteredRestaurants;

    return CustomScrollView(
      physics: const AlwaysScrollableScrollPhysics(),
      slivers: [
        SliverPadding(
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 0),
          sliver: SliverToBoxAdapter(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _buildSearchBar(theme),
                if (_query.isEmpty) ...[
                  const SizedBox(height: 16),
                  _buildTrendingSearches(theme),
                ],
                const SizedBox(height: 16),
                _buildCategoryChips(theme),
                if (_query.isEmpty && _selectedCategory == null) ...[
                  const SizedBox(height: 24),
                  _buildFeaturedCollections(theme),
                ],
                const SizedBox(height: 20),
                _buildResultsHeader(theme, restaurants.length),
                const SizedBox(height: 12),
              ],
            ),
          ),
        ),
        if (restaurants.isEmpty)
          SliverFillRemaining(
            hasScrollBody: false,
            child: EmptyStateView(
              icon: Icons.search_off_rounded,
              title: 'No restaurants found',
              subtitle: 'Try a different search term or clear your filters.',
              actionLabel: 'Clear filters',
              onAction: _clearFilters,
            ),
          )
        else
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 24),
            sliver: SliverGrid(
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                mainAxisSpacing: 16,
                crossAxisSpacing: 16,
                childAspectRatio: 0.78,
              ),
              delegate: SliverChildBuilderDelegate(
                (context, index) {
                  final restaurant = restaurants[index];
                  return _RestaurantCard(restaurant: restaurant)
                      .animate()
                      .fadeIn(
                        duration: 300.ms,
                        delay: (index * 40).ms,
                      )
                      .slideY(begin: 0.08, end: 0, duration: 300.ms, delay: (index * 40).ms);
                },
                childCount: restaurants.length,
              ),
            ),
          ),
      ],
    );
  }

  Widget _buildSkeletonList() {
    return ListView(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.all(16),
      children: [
        const AppSkeleton(height: 52, borderRadius: 26),
        const SizedBox(height: 20),
        const AppSkeleton(width: 160, height: 18),
        const SizedBox(height: 20),
        GridView.count(
          crossAxisCount: 2,
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          mainAxisSpacing: 16,
          crossAxisSpacing: 16,
          childAspectRatio: 0.78,
          children: List.generate(6, (_) => const AppCardSkeleton(imageHeight: 120)),
        ),
      ],
    );
  }

  Widget _buildSearchBar(ThemeData theme) {
    return Material(
      color: theme.colorScheme.surfaceContainerHighest,
      borderRadius: BorderRadius.circular(28),
      child: TextField(
        controller: _searchController,
        onChanged: (value) => setState(() => _query = value),
        decoration: InputDecoration(
          hintText: 'Search restaurants or location',
          border: InputBorder.none,
          prefixIcon: Icon(Icons.search_rounded, color: theme.colorScheme.primary),
          suffixIcon: _query.isNotEmpty
              ? IconButton(
                  icon: const Icon(Icons.close_rounded),
                  onPressed: () => setState(() {
                    _query = '';
                    _searchController.clear();
                  }),
                )
              : PopupMenuButton<_SortOption>(
                  icon: Icon(Icons.sort_rounded, color: theme.colorScheme.onSurfaceVariant),
                  tooltip: 'Sort',
                  onSelected: (option) => setState(() => _sort = option),
                  itemBuilder: (context) => _SortOption.values
                      .map(
                        (option) => PopupMenuItem(
                          value: option,
                          child: Row(
                            children: [
                              if (option == _sort)
                                Icon(Icons.check_rounded, size: 18, color: theme.colorScheme.primary)
                              else
                                const SizedBox(width: 18),
                              const SizedBox(width: 8),
                              Text(option.label),
                            ],
                          ),
                        ),
                      )
                      .toList(),
                ),
          filled: true,
          fillColor: Colors.transparent,
          contentPadding: const EdgeInsets.symmetric(vertical: 14, horizontal: 8),
        ),
      ),
    );
  }

  Widget _buildTrendingSearches(ThemeData theme) {
    final trending = _trendingSearches;
    if (trending.isEmpty) return const SizedBox.shrink();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text('Trending searches', style: theme.textTheme.labelLarge),
        const SizedBox(height: 10),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: trending.map((term) {
            return ActionChip(
              avatar: Icon(Icons.local_fire_department_rounded, size: 16, color: theme.colorScheme.primary),
              label: Text(term),
              onPressed: () => _applyTrendingSearch(term),
            );
          }).toList(),
        ),
      ],
    );
  }

  Widget _buildCategoryChips(ThemeData theme) {
    if (_categories.isEmpty) return const SizedBox.shrink();

    return SizedBox(
      height: 42,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        physics: const BouncingScrollPhysics(),
        itemCount: _categories.length + 1,
        separatorBuilder: (_, __) => const SizedBox(width: 8),
        itemBuilder: (context, index) {
          if (index == 0) {
            final selected = _selectedCategory == null;
            return _CategoryChip(
              label: 'All',
              selected: selected,
              onTap: () => setState(() => _selectedCategory = null),
            );
          }
          final category = _categories[index - 1];
          final selected = _selectedCategory == category.name;
          return _CategoryChip(
            label: category.name,
            selected: selected,
            onTap: () => setState(
              () => _selectedCategory = selected ? null : category.name,
            ),
          );
        },
      ),
    );
  }

  Widget _buildFeaturedCollections(ThemeData theme) {
    final collections = <String, List<RestaurantModel>>{
      'Top Rated': _topRated,
      'Newly Added': _newlyAdded,
    };

    final nonEmpty = collections.entries.where((e) => e.value.isNotEmpty).toList();
    if (nonEmpty.isEmpty) return const SizedBox.shrink();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        for (final entry in nonEmpty) ...[
          SectionHeader(title: entry.key),
          SizedBox(
            height: 172,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              physics: const BouncingScrollPhysics(),
              itemCount: entry.value.length,
              separatorBuilder: (_, __) => const SizedBox(width: 12),
              itemBuilder: (context, index) {
                final restaurant = entry.value[index];
                return SizedBox(
                  width: 150,
                  child: _FeaturedCard(restaurant: restaurant),
                );
              },
            ),
          ),
          const SizedBox(height: 8),
        ],
      ],
    );
  }

  Widget _buildResultsHeader(ThemeData theme, int count) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(
          '$count restaurant${count == 1 ? '' : 's'}',
          style: theme.textTheme.labelLarge?.copyWith(color: theme.colorScheme.onSurfaceVariant),
        ),
        Text(
          _sort.label,
          style: theme.textTheme.labelMedium?.copyWith(color: theme.colorScheme.primary),
        ),
      ],
    );
  }
}

class _CategoryChip extends StatelessWidget {
  final String label;
  final bool selected;
  final VoidCallback onTap;

  const _CategoryChip({
    required this.label,
    required this.selected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return GestureDetector(
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 220),
        curve: Curves.easeOut,
        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 10),
        decoration: BoxDecoration(
          color: selected ? theme.colorScheme.primary : theme.colorScheme.surfaceContainerHighest,
          borderRadius: BorderRadius.circular(20),
        ),
        child: AnimatedDefaultTextStyle(
          duration: const Duration(milliseconds: 220),
          style: theme.textTheme.labelLarge!.copyWith(
            color: selected ? theme.colorScheme.onPrimary : theme.colorScheme.onSurfaceVariant,
            fontWeight: selected ? FontWeight.w700 : FontWeight.w500,
          ),
          child: Text(label),
        ),
      ),
    ).animate(target: selected ? 1 : 0).scaleXY(begin: 1, end: 1.04, duration: 180.ms, curve: Curves.easeOut);
  }
}

class _RestaurantCard extends StatelessWidget {
  final RestaurantModel restaurant;

  const _RestaurantCard({required this.restaurant});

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
            aspectRatio: 1.4,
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
                  top: 8,
                  right: 8,
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(
                      color: Colors.black.withValues(alpha: 0.55),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(Icons.star_rounded, color: Colors.amber, size: 14),
                        const SizedBox(width: 3),
                        Text(
                          restaurant.rating.toStringAsFixed(1),
                          style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.w600),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(12, 10, 12, 12),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  restaurant.name,
                  style: theme.textTheme.titleSmall,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
                const SizedBox(height: 4),
                Row(
                  children: [
                    Icon(Icons.location_on_outlined, size: 14, color: theme.colorScheme.onSurfaceVariant),
                    const SizedBox(width: 2),
                    Expanded(
                      child: Text(
                        restaurant.location,
                        style: theme.textTheme.bodySmall,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _FeaturedCard extends StatelessWidget {
  final RestaurantModel restaurant;

  const _FeaturedCard({required this.restaurant});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return AppCard(
      padding: EdgeInsets.zero,
      borderRadius: 18,
      onTap: () {
        Navigator.push(
          context,
          MaterialPageRoute(builder: (_) => RestaurantDetailPage(restaurant: restaurant)),
        );
      },
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(
            child: CachedImage(
              imageUrl: restaurant.coverImage,
              width: double.infinity,
              fit: BoxFit.cover,
              borderRadius: 18,
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(10, 8, 10, 8),
            child: Text(
              restaurant.name,
              style: theme.textTheme.labelLarge,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
            ),
          ),
        ],
      ),
    );
  }
}
