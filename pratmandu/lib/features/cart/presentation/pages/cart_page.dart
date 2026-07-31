import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:pratmandu/features/cart/domain/entities/cart_item.dart';
import 'package:pratmandu/features/cart/presentation/state/cart_notifier.dart';
import 'package:pratmandu/features/coupons/data/datasources/coupon_remote_datasource.dart';
import 'package:pratmandu/features/orders/presentation/pages/checkout_page.dart';
import 'package:pratmandu/shared/widgets/app_card.dart';
import 'package:pratmandu/shared/widgets/app_primary_button.dart';
import 'package:pratmandu/shared/widgets/app_snackbar.dart';
import 'package:pratmandu/shared/widgets/cached_image.dart';
import 'package:pratmandu/shared/widgets/empty_state_view.dart';
import 'package:pratmandu/shared/widgets/section_header.dart';

/// Flat delivery-fee estimate shown on the cart/checkout summary.
///
/// The backend doesn't expose a delivery-fee field ahead of checkout (only
/// `OrderModel.deliveryFee`, which is populated *after* an order is placed),
/// so this is a presentational-only placeholder, clearly labeled as an
/// estimate.
const double kEstimatedDeliveryFee = 60;

class CartPage extends ConsumerStatefulWidget {
  const CartPage({super.key});

  @override
  ConsumerState<CartPage> createState() => _CartPageState();
}

class _CartPageState extends ConsumerState<CartPage> {
  final _couponController = TextEditingController();
  bool _isApplyingCoupon = false;

  @override
  void dispose() {
    _couponController.dispose();
    super.dispose();
  }

  Future<void> _applyCoupon() async {
    final code = _couponController.text.trim();
    if (code.isEmpty) return;

    setState(() => _isApplyingCoupon = true);
    final datasource = ref.read(couponRemoteDatasourceProvider);
    final cart = ref.read(cartProvider);
    final result = await datasource.validate(code: code, subtotal: cart.subtotal);
    if (!mounted) return;
    setState(() => _isApplyingCoupon = false);

    result.fold(
      (failure) => AppSnackbar.error(context, failure.message),
      (coupon) {
        ref.read(cartProvider.notifier).applyCoupon(coupon);
        _couponController.clear();
        AppSnackbar.success(context, 'Coupon ${coupon.code} applied');
      },
    );
  }

  void _goToCheckout() {
    final cart = ref.read(cartProvider);
    if (cart.isEmpty) return;

    Navigator.push(
      context,
      MaterialPageRoute(builder: (_) => const CheckoutPage()),
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final cart = ref.watch(cartProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Cart')),
      body: SafeArea(
        child: cart.isEmpty
            ? _buildEmpty(context)
            : Column(
                children: [
                  Expanded(
                    child: SingleChildScrollView(
                      physics: const AlwaysScrollableScrollPhysics(),
                      padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          SectionHeader(title: 'Items (${cart.items.length})'),
                          ...cart.items.map((item) => Padding(
                                padding: const EdgeInsets.only(bottom: 10),
                                child: _CartItemCard(item: item),
                              )),
                          const SizedBox(height: 12),
                          _buildCouponCard(context, theme, cart),
                          const SizedBox(height: 16),
                          _buildPriceBreakdown(context, theme, cart),
                        ],
                      ),
                    ),
                  ),
                  _buildCheckoutBar(context, theme, cart),
                ],
              ),
      ),
    );
  }

  Widget _buildEmpty(BuildContext context) {
    return EmptyStateView(
      icon: Icons.shopping_cart_outlined,
      title: 'Your cart is empty',
      subtitle: 'Looks like you haven\'t added anything yet.\nBrowse restaurants to get started.',
      actionLabel: 'Browse restaurants',
      onAction: () => Navigator.of(context).pop(),
    );
  }

  Widget _buildCouponCard(BuildContext context, ThemeData theme, CartState cart) {
    return AppCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Coupon', style: theme.textTheme.titleMedium),
          const SizedBox(height: 12),
          if (cart.appliedCoupon != null)
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
              decoration: BoxDecoration(
                color: theme.colorScheme.primaryContainer.withValues(alpha: 0.4),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Row(
                children: [
                  Icon(Icons.local_offer_outlined, color: theme.colorScheme.primary, size: 20),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Text(
                      '${cart.appliedCoupon!.code} applied  (-Rs. ${cart.discount.toStringAsFixed(0)})',
                      style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w600),
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                  IconButton(
                    onPressed: () => ref.read(cartProvider.notifier).removeCoupon(),
                    icon: const Icon(Icons.close_rounded),
                    tooltip: 'Remove coupon',
                  ),
                ],
              ),
            )
          else
            Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _couponController,
                    textCapitalization: TextCapitalization.characters,
                    decoration: const InputDecoration(
                      hintText: 'Enter coupon code',
                      isDense: true,
                    ),
                  ),
                ),
                const SizedBox(width: 10),
                SizedBox(
                  height: 44,
                  child: AppPrimaryButton(
                    label: 'Apply',
                    height: 44,
                    isLoading: _isApplyingCoupon,
                    onPressed: _isApplyingCoupon ? null : _applyCoupon,
                  ),
                ),
              ],
            ),
        ],
      ),
    );
  }

  Widget _buildPriceBreakdown(BuildContext context, ThemeData theme, CartState cart) {
    final total = cart.subtotal - cart.discount + kEstimatedDeliveryFee;
    return AppCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Price details', style: theme.textTheme.titleMedium),
          const SizedBox(height: 12),
          _summaryRow(theme, 'Subtotal', cart.subtotal),
          if (cart.discount > 0) _summaryRow(theme, 'Discount', -cart.discount, valueColor: theme.colorScheme.primary),
          _summaryRow(theme, 'Delivery (estimated)', kEstimatedDeliveryFee),
          const Padding(padding: EdgeInsets.symmetric(vertical: 8), child: Divider(height: 1)),
          _summaryRow(theme, 'Total', total, bold: true),
          const SizedBox(height: 4),
          Text(
            'Final delivery fee and tax are confirmed at checkout.',
            style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant),
          ),
        ],
      ),
    );
  }

  Widget _buildCheckoutBar(BuildContext context, ThemeData theme, CartState cart) {
    final total = cart.subtotal - cart.discount + kEstimatedDeliveryFee;
    return Container(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 16),
      decoration: BoxDecoration(
        color: theme.colorScheme.surface,
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.05),
            blurRadius: 10,
            offset: const Offset(0, -4),
          ),
        ],
      ),
      child: Row(
        children: [
          Expanded(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Total', style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
                FittedBox(
                  fit: BoxFit.scaleDown,
                  alignment: Alignment.centerLeft,
                  child: Text(
                    'Rs. ${total.toStringAsFixed(0)}',
                    style: theme.textTheme.titleLarge?.copyWith(fontWeight: FontWeight.bold),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            flex: 2,
            child: AppPrimaryButton(
              label: 'Proceed to Checkout',
              height: 52,
              onPressed: _goToCheckout,
            ),
          ),
        ],
      ),
    );
  }

  Widget _summaryRow(ThemeData theme, String label, double value, {bool bold = false, Color? valueColor}) {
    final style = theme.textTheme.bodyMedium?.copyWith(
      fontWeight: bold ? FontWeight.bold : FontWeight.normal,
      fontSize: bold ? 16 : 14,
      color: valueColor,
    );
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        children: [
          Expanded(
            child: Text(
              label,
              style: style?.copyWith(color: valueColor ?? theme.textTheme.bodyMedium?.color),
              overflow: TextOverflow.ellipsis,
            ),
          ),
          const SizedBox(width: 8),
          Text('Rs. ${value.toStringAsFixed(0)}', style: style),
        ],
      ),
    );
  }
}

/// Single product row in the cart list: image, name, unit price and a
/// quantity stepper wired to [CartNotifier]'s existing `addItem`
/// (increment) / `decrementItem` (decrement, which removes the line once
/// qty hits 0) methods — no new mutation methods were needed.
class _CartItemCard extends ConsumerWidget {
  final CartItem item;

  const _CartItemCard({required this.item});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);
    final menuItem = item.menuItem;

    return AppCard(
      child: Row(
        children: [
          CachedImage(
            imageUrl: menuItem.image,
            width: 64,
            height: 64,
            borderRadius: 12,
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  menuItem.name,
                  style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w600),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
                const SizedBox(height: 4),
                Text(
                  'Rs. ${menuItem.price.toStringAsFixed(0)} each',
                  style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant),
                ),
              ],
            ),
          ),
          const SizedBox(width: 8),
          _QtyStepper(item: item),
        ],
      ),
    );
  }
}

class _QtyStepper extends ConsumerWidget {
  final CartItem item;

  const _QtyStepper({required this.item});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);

    return Container(
      decoration: BoxDecoration(
        color: theme.colorScheme.surfaceContainerHighest,
        borderRadius: BorderRadius.circular(10),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          IconButton(
            onPressed: () => ref.read(cartProvider.notifier).decrementItem(item.menuItem.id),
            icon: const Icon(Icons.remove_rounded, size: 18),
            visualDensity: VisualDensity.compact,
          ),
          Text('${item.qty}', style: theme.textTheme.titleSmall),
          IconButton(
            onPressed: () => ref.read(cartProvider.notifier).addItem(item.menuItem),
            icon: Icon(Icons.add_rounded, size: 18, color: theme.colorScheme.primary),
            visualDensity: VisualDensity.compact,
          ),
        ],
      ),
    );
  }
}
