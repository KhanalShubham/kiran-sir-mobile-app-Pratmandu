import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:pratmandu/features/auth/presentation/state/auth_notifier.dart';
import 'package:pratmandu/features/cart/presentation/pages/cart_page.dart' show kEstimatedDeliveryFee;
import 'package:pratmandu/features/cart/presentation/state/cart_notifier.dart';
import 'package:pratmandu/features/orders/data/repositories/order_repository.dart';
import 'package:pratmandu/features/orders/presentation/pages/my_orders_page.dart';
import 'package:pratmandu/shared/widgets/app_card.dart';
import 'package:pratmandu/shared/widgets/app_primary_button.dart';
import 'package:pratmandu/shared/widgets/app_snackbar.dart';
import 'package:pratmandu/shared/widgets/section_header.dart';

/// Presentational-only tax rate. The backend `checkout()` call has no tax
/// field/parameter, so this is not sent anywhere — it only affects what's
/// shown on this summary. Kept at 0% since there's no real tax policy yet.
const double kEstimatedTaxRate = 0.0;

enum _PaymentMethod { cashOnDelivery }

class CheckoutPage extends ConsumerStatefulWidget {
  const CheckoutPage({super.key});

  @override
  ConsumerState<CheckoutPage> createState() => _CheckoutPageState();
}

class _CheckoutPageState extends ConsumerState<CheckoutPage> {
  late final TextEditingController _addressController;
  _PaymentMethod _paymentMethod = _PaymentMethod.cashOnDelivery;
  bool _isPlacingOrder = false;

  @override
  void initState() {
    super.initState();
    final address = ref.read(authNotifierProvider).value?.address ?? '';
    _addressController = TextEditingController(text: address);
  }

  @override
  void dispose() {
    _addressController.dispose();
    super.dispose();
  }

  Future<void> _placeOrder() async {
    final cart = ref.read(cartProvider);
    if (cart.isEmpty) return;

    if (_addressController.text.trim().isEmpty) {
      AppSnackbar.error(context, 'Please enter a delivery address');
      return;
    }

    setState(() => _isPlacingOrder = true);
    // Exact same payload/shape that cart_page.dart used to send — the
    // backend `checkout()` signature only accepts `items` and
    // `couponCode`, so the delivery address entered above is UI-only for
    // this order and is not part of the request.
    final repo = ref.read(orderRepositoryProvider);
    final result = await repo.checkout(
      items: cart.items
          .map((i) => {'menuItemId': i.menuItem.id, 'qty': i.qty})
          .toList(),
      couponCode: cart.appliedCoupon?.code,
    );
    if (!mounted) return;
    setState(() => _isPlacingOrder = false);

    result.fold(
      (failure) => AppSnackbar.error(context, failure.message),
      (order) {
        ref.read(cartProvider.notifier).clear();
        AppSnackbar.success(context, 'Order placed successfully');
        Navigator.pushReplacement(
          context,
          MaterialPageRoute(builder: (_) => const MyOrdersPage()),
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final cart = ref.watch(cartProvider);
    final subtotal = cart.subtotal;
    final discount = cart.discount;
    final tax = (subtotal - discount) * kEstimatedTaxRate;
    final total = subtotal - discount + kEstimatedDeliveryFee + tax;

    return Scaffold(
      appBar: AppBar(title: const Text('Checkout')),
      body: SafeArea(
        child: cart.isEmpty
            ? Center(
                child: Text('Your cart is empty', style: theme.textTheme.bodyMedium),
              )
            : Column(
                children: [
                  Expanded(
                    child: SingleChildScrollView(
                      physics: const AlwaysScrollableScrollPhysics(),
                      padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const SectionHeader(title: 'Delivery address', actionLabel: '', onActionTap: null),
                          AppCard(
                            child: TextFormField(
                              controller: _addressController,
                              maxLines: 3,
                              decoration: const InputDecoration(
                                hintText: 'Enter your full delivery address',
                                border: InputBorder.none,
                                isDense: true,
                              ),
                            ),
                          ),
                          const SizedBox(height: 16),
                          const SectionHeader(title: 'Payment method', actionLabel: '', onActionTap: null),
                          _buildPaymentMethods(theme),
                          const SizedBox(height: 16),
                          const SectionHeader(title: 'Estimated delivery', actionLabel: '', onActionTap: null),
                          AppCard(
                            child: Row(
                              children: [
                                Icon(Icons.access_time_rounded, color: theme.colorScheme.primary),
                                const SizedBox(width: 12),
                                Text('30–45 min', style: theme.textTheme.titleSmall),
                                const Spacer(),
                                Text(
                                  'Estimate only',
                                  style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant),
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(height: 16),
                          const SectionHeader(title: 'Order summary', actionLabel: '', onActionTap: null),
                          AppCard(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                ...cart.items.map((item) => Padding(
                                      padding: const EdgeInsets.symmetric(vertical: 4),
                                      child: Row(
                                        children: [
                                          Expanded(
                                            child: Text(
                                              '${item.menuItem.name}  x${item.qty}',
                                              style: theme.textTheme.bodyMedium,
                                              maxLines: 1,
                                              overflow: TextOverflow.ellipsis,
                                            ),
                                          ),
                                          const SizedBox(width: 8),
                                          Text('Rs. ${item.lineTotal.toStringAsFixed(0)}', style: theme.textTheme.bodyMedium),
                                        ],
                                      ),
                                    )),
                                const Padding(padding: EdgeInsets.symmetric(vertical: 8), child: Divider(height: 1)),
                                _summaryRow(theme, 'Subtotal', subtotal),
                                if (discount > 0) _summaryRow(theme, 'Discount', -discount, valueColor: theme.colorScheme.primary),
                                _summaryRow(theme, 'Delivery (estimated)', kEstimatedDeliveryFee),
                                _summaryRow(theme, 'Tax (${(kEstimatedTaxRate * 100).toStringAsFixed(0)}%)', tax),
                                const Padding(padding: EdgeInsets.symmetric(vertical: 8), child: Divider(height: 1)),
                                _summaryRow(theme, 'Total', total, bold: true),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  _buildBottomBar(theme, total),
                ],
              ),
      ),
    );
  }

  Widget _buildBottomBar(ThemeData theme, double total) {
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
              label: 'Place Order',
              height: 52,
              isLoading: _isPlacingOrder,
              onPressed: _isPlacingOrder ? null : _placeOrder,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildPaymentMethods(ThemeData theme) {
    return Column(
      children: [
        _PaymentMethodCard(
          title: 'Cash on Delivery',
          subtitle: 'Pay with cash when your order arrives',
          icon: Icons.payments_outlined,
          selected: _paymentMethod == _PaymentMethod.cashOnDelivery,
          enabled: true,
          onTap: () => setState(() => _paymentMethod = _PaymentMethod.cashOnDelivery),
        ),
        const SizedBox(height: 10),
        _PaymentMethodCard(
          title: 'Credit / Debit Card',
          subtitle: 'Unavailable in this build',
          icon: Icons.credit_card_outlined,
          selected: false,
          enabled: false,
          onTap: null,
        ),
        const SizedBox(height: 10),
        _PaymentMethodCard(
          title: 'Digital Wallet',
          subtitle: 'Unavailable in this build',
          icon: Icons.account_balance_wallet_outlined,
          selected: false,
          enabled: false,
          onTap: null,
        ),
      ],
    );
  }

  Widget _summaryRow(ThemeData theme, String label, double value, {bool bold = false, Color? valueColor}) {
    final style = theme.textTheme.bodyMedium?.copyWith(
      fontWeight: bold ? FontWeight.bold : FontWeight.normal,
      fontSize: bold ? 16 : 14,
    );
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        children: [
          Expanded(
            child: Text(
              label,
              style: style?.copyWith(color: valueColor),
              overflow: TextOverflow.ellipsis,
            ),
          ),
          const SizedBox(width: 8),
          Text('Rs. ${value.toStringAsFixed(0)}', style: style?.copyWith(color: valueColor)),
        ],
      ),
    );
  }
}

class _PaymentMethodCard extends StatelessWidget {
  final String title;
  final String subtitle;
  final IconData icon;
  final bool selected;
  final bool enabled;
  final VoidCallback? onTap;

  const _PaymentMethodCard({
    required this.title,
    required this.subtitle,
    required this.icon,
    required this.selected,
    required this.enabled,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final borderColor = selected ? theme.colorScheme.primary : theme.colorScheme.outlineVariant;

    return Opacity(
      opacity: enabled ? 1 : 0.5,
      child: Container(
        decoration: BoxDecoration(
          border: Border.all(color: borderColor, width: selected ? 2 : 1),
          borderRadius: BorderRadius.circular(16),
        ),
        child: Material(
          color: Colors.transparent,
          borderRadius: BorderRadius.circular(16),
          child: InkWell(
            onTap: enabled ? onTap : null,
            borderRadius: BorderRadius.circular(16),
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Row(
                children: [
                  Icon(icon, color: selected ? theme.colorScheme.primary : theme.colorScheme.onSurfaceVariant),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          title,
                          style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w600),
                          overflow: TextOverflow.ellipsis,
                        ),
                        Text(
                          subtitle,
                          style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant),
                          overflow: TextOverflow.ellipsis,
                        ),
                      ],
                    ),
                  ),
                  if (enabled)
                    Icon(
                      selected ? Icons.radio_button_checked_rounded : Icons.radio_button_off_rounded,
                      color: selected ? theme.colorScheme.primary : theme.colorScheme.onSurfaceVariant,
                    ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
