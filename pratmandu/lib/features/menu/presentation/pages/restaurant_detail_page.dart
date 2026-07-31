import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:pratmandu/features/cart/presentation/state/cart_notifier.dart';
import 'package:pratmandu/features/home/data/models/restaurant_model.dart';
import 'package:pratmandu/features/menu/data/models/menu_item_model.dart';
import 'package:pratmandu/features/menu/data/repositories/menu_repository.dart';
import 'package:pratmandu/features/reviews/presentation/widgets/reviews_section.dart';

class RestaurantDetailPage extends ConsumerStatefulWidget {
  final RestaurantModel restaurant;

  const RestaurantDetailPage({super.key, required this.restaurant});

  @override
  ConsumerState<RestaurantDetailPage> createState() => _RestaurantDetailPageState();
}

class _RestaurantDetailPageState extends ConsumerState<RestaurantDetailPage> {
  bool _isLoading = true;
  String? _error;
  List<MenuItemModel> _menuItems = [];

  @override
  void initState() {
    super.initState();
    _loadMenu();
  }

  Future<void> _loadMenu() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    final repo = ref.read(menuRepositoryProvider);
    final result = await repo.getMenuItems(restaurantId: widget.restaurant.id);
    if (!mounted) return;

    result.fold(
      (failure) => setState(() {
        _error = failure.message;
        _isLoading = false;
      }),
      (items) => setState(() {
        _menuItems = items;
        _isLoading = false;
      }),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 0,
        foregroundColor: Colors.black,
        title: Text(widget.restaurant.name),
      ),
      body: RefreshIndicator(
        onRefresh: _loadMenu,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            Text(
              widget.restaurant.location,
              style: const TextStyle(color: Colors.grey),
            ),
            const SizedBox(height: 8),
            Row(
              children: [
                const Icon(Icons.star, color: Colors.orange, size: 18),
                const SizedBox(width: 4),
                Text(widget.restaurant.rating.toStringAsFixed(1)),
              ],
            ),
            const SizedBox(height: 20),

            const Text('Menu', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
            const SizedBox(height: 12),

            if (_isLoading)
              const Padding(
                padding: EdgeInsets.symmetric(vertical: 24),
                child: Center(child: CircularProgressIndicator(color: Color(0xFFE53935))),
              )
            else if (_error != null)
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 12),
                child: Text(_error!, style: const TextStyle(color: Colors.grey)),
              )
            else if (_menuItems.isEmpty)
              const Padding(
                padding: EdgeInsets.symmetric(vertical: 12),
                child: Text('No menu items yet', style: TextStyle(color: Colors.grey)),
              )
            else
              ..._menuItems.map(_menuItemTile),

            const Divider(height: 32),
            ReviewsSection(restaurantId: widget.restaurant.id),
          ],
        ),
      ),
    );
  }

  Widget _menuItemTile(MenuItemModel item) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: Colors.grey.shade100,
        borderRadius: BorderRadius.circular(14),
      ),
      child: Row(
        children: [
          Container(
            height: 56,
            width: 56,
            decoration: BoxDecoration(
              color: Colors.grey.shade300,
              borderRadius: BorderRadius.circular(12),
            ),
            child: const Icon(Icons.fastfood, size: 26),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(item.name, style: const TextStyle(fontWeight: FontWeight.bold)),
                Text(item.category, style: const TextStyle(color: Colors.grey, fontSize: 12)),
                Text('Rs. ${item.price.toStringAsFixed(0)}'),
              ],
            ),
          ),
          if (!item.isAvailable)
            const Text('Unavailable', style: TextStyle(color: Colors.grey))
          else
            IconButton(
              onPressed: () {
                ref.read(cartProvider.notifier).addItem(item);
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(content: Text('${item.name} added to cart'), duration: const Duration(seconds: 1)),
                );
              },
              icon: const Icon(Icons.add_circle, color: Color(0xFFE53935)),
            ),
        ],
      ),
    );
  }
}
