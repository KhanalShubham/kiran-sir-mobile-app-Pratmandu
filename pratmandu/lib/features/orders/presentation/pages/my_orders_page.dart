import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';

import 'package:pratmandu/features/cart/presentation/pages/cart_page.dart';
import 'package:pratmandu/features/cart/presentation/state/cart_notifier.dart';
import 'package:pratmandu/features/home/presentation/pages/explore_page.dart';
import 'package:pratmandu/features/menu/data/models/menu_item_model.dart';
import 'package:pratmandu/features/orders/data/models/order_model.dart';
import 'package:pratmandu/features/orders/data/repositories/order_repository.dart';
import 'package:pratmandu/shared/widgets/app_card.dart';
import 'package:pratmandu/shared/widgets/app_skeleton.dart';
import 'package:pratmandu/shared/widgets/app_snackbar.dart';
import 'package:pratmandu/shared/widgets/empty_state_view.dart';
import 'package:pratmandu/shared/widgets/error_state_view.dart';
import 'package:pratmandu/shared/widgets/section_header.dart';
import 'package:pratmandu/shared/widgets/status_chip.dart';

/// Order statuses that mean "still in flight" — everything else (delivered,
/// cancelled) is considered done and moves to the "Past orders" section.
const _activeStatuses = {'pending', 'paid', 'preparing'};

/// Ordered progression used to drive the timeline/stepper. Mirrors the
/// backend `Order.status` enum in `backend/src/models/Order.js`
/// (pending, paid, preparing, delivered, cancelled) — `cancelled` is a
/// terminal failure state handled separately, not a step on this track.
const _progressSteps = ['pending', 'paid', 'preparing', 'delivered'];

const _progressStepLabels = {
  'pending': 'Placed',
  'paid': 'Paid',
  'preparing': 'Preparing',
  'delivered': 'Delivered',
};

class MyOrdersPage extends ConsumerStatefulWidget {
  const MyOrdersPage({super.key});

  @override
  ConsumerState<MyOrdersPage> createState() => _MyOrdersPageState();
}

class _MyOrdersPageState extends ConsumerState<MyOrdersPage> {
  bool _isLoading = true;
  String? _error;
  List<OrderModel> _orders = [];

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    final repo = ref.read(orderRepositoryProvider);
    final result = await repo.myOrders();
    if (!mounted) return;

    result.fold(
      (failure) => setState(() {
        _error = failure.message;
        _isLoading = false;
      }),
      (orders) => setState(() {
        // Reverse-chronological: newest first. `createdAt` can be null for
        // legacy/seed data, those sort to the bottom rather than crashing.
        _orders = [...orders]..sort((a, b) {
            final aDate = a.createdAt;
            final bDate = b.createdAt;
            if (aDate == null && bDate == null) return 0;
            if (aDate == null) return 1;
            if (bDate == null) return -1;
            return bDate.compareTo(aDate);
          });
        _isLoading = false;
      }),
    );
  }

  void _browseRestaurants() {
    Navigator.push(context, MaterialPageRoute(builder: (_) => const ExplorePage()));
  }

  /// Best-effort reorder.
  ///
  /// `OrderModel.items` (`OrderItemModel`) only carries `menuItemId`, `name`,
  /// `qty` and `priceSnapshot` — the backend order-item schema
  /// (`backend/src/models/Order.js`) never stores `restaurantId`,
  /// `category`, `image` or `isAvailable`, so a full `MenuItemModel` can't be
  /// faithfully reconstructed from an order alone (no new endpoint was added
  /// to fetch the live menu item, per the "no new request shape" constraint).
  /// We rebuild a minimal `MenuItemModel` using the price snapshot and empty
  /// placeholders for the fields the order doesn't carry, add it to the cart
  /// via the existing public `CartNotifier.addItem`, and surface a success
  /// snackbar. This is good enough to let the user reorder the same items at
  /// the same price without a new backend call, but it does mean reordered
  /// items won't have a restaurant/category/image tag until the cart re-syncs
  /// with a real menu item elsewhere.
  void _reorder(OrderModel order) {
    if (order.items.isEmpty) return;

    final notifier = ref.read(cartProvider.notifier);
    for (final item in order.items) {
      final menuItem = MenuItemModel(
        id: item.menuItemId,
        restaurantId: '',
        name: item.name.isEmpty ? 'Item' : item.name,
        category: '',
        price: item.priceSnapshot,
        image: '',
        isAvailable: true,
      );
      for (var i = 0; i < item.qty; i++) {
        notifier.addItem(menuItem);
      }
    }

    AppSnackbar.success(context, 'Items added to cart');
    Navigator.push(context, MaterialPageRoute(builder: (_) => const CartPage()));
  }

  void _trackOrder(OrderModel order) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (sheetContext) => _OrderTrackingSheet(order: order),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('My orders')),
      body: _buildBody(),
    );
  }

  Widget _buildBody() {
    if (_isLoading) {
      return ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: 4,
        itemBuilder: (context, index) => const Padding(
          padding: EdgeInsets.only(bottom: 16),
          child: AppCardSkeleton(imageHeight: 0),
        ),
      );
    }

    if (_error != null) {
      return ErrorStateView(message: _error!, onRetry: _load);
    }

    if (_orders.isEmpty) {
      return EmptyStateView(
        icon: Icons.receipt_long_outlined,
        title: 'No orders yet',
        subtitle: 'When you place an order, it will show up here.',
        actionLabel: 'Browse restaurants',
        onAction: _browseRestaurants,
      );
    }

    final active = _orders.where((o) => _activeStatuses.contains(o.status)).toList();
    final past = _orders.where((o) => !_activeStatuses.contains(o.status)).toList();

    final children = <Widget>[];
    var cardIndex = 0;

    if (active.isNotEmpty && past.isNotEmpty) {
      // Only bother splitting into sections when there's a genuine mix —
      // otherwise a single clean list reads better.
      children.add(const SectionHeader(title: 'Active orders', actionLabel: ''));
      for (final order in active) {
        children.add(_animatedCard(order, cardIndex++));
      }
      children.add(const SizedBox(height: 8));
      children.add(const SectionHeader(title: 'Past orders', actionLabel: ''));
      for (final order in past) {
        children.add(_animatedCard(order, cardIndex++));
      }
    } else {
      for (final order in _orders) {
        children.add(_animatedCard(order, cardIndex++));
      }
    }

    return RefreshIndicator(
      onRefresh: _load,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: children,
      ),
    );
  }

  Widget _animatedCard(OrderModel order, int index) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: _OrderCard(
        order: order,
        onTrack: () => _trackOrder(order),
        onReorder: () => _reorder(order),
      ),
    )
        .animate(delay: Duration(milliseconds: 40 * index))
        .fadeIn(duration: const Duration(milliseconds: 300))
        .slideY(begin: 0.08, end: 0, duration: const Duration(milliseconds: 300));
  }
}

class _OrderCard extends StatelessWidget {
  final OrderModel order;
  final VoidCallback onTrack;
  final VoidCallback onReorder;

  const _OrderCard({required this.order, required this.onTrack, required this.onReorder});

  String get _shortId => order.id.substring(0, order.id.length.clamp(0, 8));

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final dateLabel = order.createdAt != null
        ? DateFormat('MMM d, yyyy • h:mm a').format(order.createdAt!)
        : 'Date unavailable';
    final itemCount = order.items.fold<int>(0, (sum, i) => sum + i.qty);

    return AppCard(
      onTap: onTrack,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Order #$_shortId',
                      style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w700),
                      overflow: TextOverflow.ellipsis,
                    ),
                    const SizedBox(height: 4),
                    Text(
                      dateLabel,
                      style: theme.textTheme.bodySmall?.copyWith(
                        color: theme.colorScheme.onSurfaceVariant,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              StatusChip(status: order.status),
            ],
          ),
          const SizedBox(height: 14),
          _ItemThumbnailsRow(items: order.items),
          const SizedBox(height: 14),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                '$itemCount item${itemCount == 1 ? '' : 's'}',
                style: theme.textTheme.bodyMedium?.copyWith(
                  color: theme.colorScheme.onSurfaceVariant,
                ),
              ),
              Text(
                'Rs. ${order.total.toStringAsFixed(0)}',
                style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w700),
              ),
            ],
          ),
          const SizedBox(height: 14),
          Row(
            children: [
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: onTrack,
                  icon: const Icon(Icons.local_shipping_outlined, size: 18),
                  label: const Text('Track order'),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: onReorder,
                  icon: const Icon(Icons.replay_rounded, size: 18),
                  label: const Text('Reorder'),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _ItemThumbnailsRow extends StatelessWidget {
  final List<OrderItemModel> items;

  const _ItemThumbnailsRow({required this.items});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    if (items.isEmpty) {
      return Text(
        'No item details available',
        style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant),
      );
    }

    // OrderItemModel never carries an image URL (the backend order-item
    // schema only stores menuItemId/qty/priceSnapshot), so thumbnails are
    // icon placeholders rather than real product photos.
    const maxThumbs = 5;
    final shown = items.take(maxThumbs).toList();
    final overflow = items.length - shown.length;

    return SizedBox(
      height: 40,
      child: Row(
        children: [
          ...shown.map(
            (item) => Padding(
              padding: const EdgeInsets.only(right: 8),
              child: Tooltip(
                message: '${item.qty} x ${item.name.isEmpty ? "Item" : item.name}',
                child: CircleAvatar(
                  radius: 18,
                  backgroundColor: theme.colorScheme.surfaceContainerHighest,
                  child: Icon(
                    Icons.restaurant_rounded,
                    size: 18,
                    color: theme.colorScheme.onSurfaceVariant,
                  ),
                ),
              ),
            ),
          ),
          if (overflow > 0)
            CircleAvatar(
              radius: 18,
              backgroundColor: theme.colorScheme.surfaceContainerHighest,
              child: Text(
                '+$overflow',
                style: theme.textTheme.labelSmall?.copyWith(
                  color: theme.colorScheme.onSurfaceVariant,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
        ],
      ),
    );
  }
}

/// Presentational "track order" bottom sheet — timeline + full item list.
/// There's no live-tracking backend, so this is derived purely from data
/// already present on [OrderModel]; no new API call is made.
class _OrderTrackingSheet extends StatelessWidget {
  final OrderModel order;

  const _OrderTrackingSheet({required this.order});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final dateLabel = order.createdAt != null
        ? DateFormat('MMM d, yyyy • h:mm a').format(order.createdAt!)
        : 'Date unavailable';

    return DraggableScrollableSheet(
      initialChildSize: 0.75,
      minChildSize: 0.4,
      maxChildSize: 0.95,
      expand: false,
      builder: (context, scrollController) {
        return Container(
          decoration: BoxDecoration(
            color: theme.colorScheme.surface,
            borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
          ),
          child: ListView(
            controller: scrollController,
            padding: const EdgeInsets.fromLTRB(20, 12, 20, 28),
            children: [
              Center(
                child: Container(
                  width: 40,
                  height: 4,
                  decoration: BoxDecoration(
                    color: theme.colorScheme.onSurfaceVariant.withValues(alpha: 0.3),
                    borderRadius: BorderRadius.circular(4),
                  ),
                ),
              ),
              const SizedBox(height: 20),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text('Order tracking', style: theme.textTheme.titleLarge),
                  StatusChip(status: order.status),
                ],
              ),
              const SizedBox(height: 4),
              Text(
                dateLabel,
                style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant),
              ),
              const SizedBox(height: 24),
              _OrderProgressTimeline(status: order.status),
              const SizedBox(height: 28),
              SectionHeader(title: 'Items (${order.items.length})', actionLabel: ''),
              ...order.items.map(
                (item) => Padding(
                  padding: const EdgeInsets.symmetric(vertical: 6),
                  child: Row(
                    children: [
                      CircleAvatar(
                        radius: 16,
                        backgroundColor: theme.colorScheme.surfaceContainerHighest,
                        child: Icon(Icons.restaurant_rounded, size: 16, color: theme.colorScheme.onSurfaceVariant),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Text(item.name.isEmpty ? 'Item' : item.name, style: theme.textTheme.bodyMedium),
                      ),
                      Text('x${item.qty}', style: theme.textTheme.bodyMedium),
                      const SizedBox(width: 12),
                      Text(
                        'Rs. ${(item.priceSnapshot * item.qty).toStringAsFixed(0)}',
                        style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w600),
                      ),
                    ],
                  ),
                ),
              ),
              const Divider(height: 28),
              _summaryRow(theme, 'Subtotal', order.subtotal),
              if (order.discount > 0) _summaryRow(theme, 'Discount', -order.discount),
              if (order.deliveryFee > 0) _summaryRow(theme, 'Delivery fee', order.deliveryFee),
              if (order.taxAmount > 0) _summaryRow(theme, 'Tax', order.taxAmount),
              const SizedBox(height: 6),
              _summaryRow(theme, 'Total', order.total, emphasize: true),
            ],
          ),
        );
      },
    );
  }

  Widget _summaryRow(ThemeData theme, String label, double amount, {bool emphasize = false}) {
    final style = emphasize
        ? theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w700)
        : theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant);

    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: style),
          Text('Rs. ${amount.toStringAsFixed(0)}', style: style),
        ],
      ),
    );
  }
}

/// Horizontal delivery-progress stepper derived purely from `order.status`.
/// `cancelled` is shown as a distinct terminal banner instead of being
/// forced into the pending → paid → preparing → delivered track.
class _OrderProgressTimeline extends StatelessWidget {
  final String status;

  const _OrderProgressTimeline({required this.status});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    if (status == 'cancelled') {
      return Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: theme.colorScheme.error.withValues(alpha: 0.1),
          borderRadius: BorderRadius.circular(14),
        ),
        child: Row(
          children: [
            Icon(Icons.cancel_outlined, color: theme.colorScheme.error),
            const SizedBox(width: 10),
            Expanded(
              child: Text(
                'This order was cancelled.',
                style: theme.textTheme.bodyMedium?.copyWith(
                  color: theme.colorScheme.error,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
          ],
        ),
      );
    }

    final currentIndex = _progressSteps.indexOf(status);
    // Unknown/unlisted status (shouldn't happen given the backend enum, but
    // guards against a null-unsafe negative index) treated as "just placed".
    final effectiveIndex = currentIndex == -1 ? 0 : currentIndex;

    return Row(
      children: List.generate(_progressSteps.length, (i) {
        final step = _progressSteps[i];
        final isDone = i <= effectiveIndex;
        final isCurrent = i == effectiveIndex;
        final color = isDone ? theme.colorScheme.primary : theme.colorScheme.outlineVariant;

        return Expanded(
          child: Column(
            children: [
              Row(
                children: [
                  if (i > 0)
                    Expanded(
                      child: Container(
                        height: 2,
                        color: i <= effectiveIndex ? theme.colorScheme.primary : theme.colorScheme.outlineVariant,
                      ),
                    ),
                  Container(
                    width: 16,
                    height: 16,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      color: color,
                      border: isCurrent
                          ? Border.all(color: theme.colorScheme.primary, width: 3)
                          : null,
                    ),
                  ),
                  if (i < _progressSteps.length - 1)
                    Expanded(
                      child: Container(
                        height: 2,
                        color: i < effectiveIndex ? theme.colorScheme.primary : theme.colorScheme.outlineVariant,
                      ),
                    ),
                ],
              ),
              const SizedBox(height: 6),
              Text(
                _progressStepLabels[step] ?? step,
                textAlign: TextAlign.center,
                style: theme.textTheme.labelSmall?.copyWith(
                  color: isDone ? theme.colorScheme.primary : theme.colorScheme.onSurfaceVariant,
                  fontWeight: isCurrent ? FontWeight.w700 : FontWeight.w500,
                ),
              ),
            ],
          ),
        );
      }),
    );
  }
}
