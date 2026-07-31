import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:pratmandu/features/cart/domain/entities/cart_item.dart';
import 'package:pratmandu/features/coupons/data/models/coupon_validation_model.dart';
import 'package:pratmandu/features/menu/data/models/menu_item_model.dart';

final cartProvider = StateNotifierProvider<CartNotifier, CartState>((ref) {
  return CartNotifier();
});

class CartState {
  final List<CartItem> items;
  final CouponValidationModel? appliedCoupon;

  const CartState({this.items = const [], this.appliedCoupon});

  double get subtotal => items.fold(0, (sum, i) => sum + i.lineTotal);
  double get discount => appliedCoupon?.discount ?? 0;
  bool get isEmpty => items.isEmpty;

  CartState copyWith({List<CartItem>? items, CouponValidationModel? appliedCoupon, bool clearCoupon = false}) {
    return CartState(
      items: items ?? this.items,
      appliedCoupon: clearCoupon ? null : (appliedCoupon ?? this.appliedCoupon),
    );
  }
}

class CartNotifier extends StateNotifier<CartState> {
  CartNotifier() : super(const CartState());

  void addItem(MenuItemModel menuItem) {
    final existingIndex = state.items.indexWhere((i) => i.menuItem.id == menuItem.id);
    if (existingIndex == -1) {
      state = state.copyWith(items: [...state.items, CartItem(menuItem: menuItem, qty: 1)]);
      return;
    }

    final updated = [...state.items];
    updated[existingIndex] = updated[existingIndex].copyWith(qty: updated[existingIndex].qty + 1);
    state = state.copyWith(items: updated);
  }

  void decrementItem(String menuItemId) {
    final existingIndex = state.items.indexWhere((i) => i.menuItem.id == menuItemId);
    if (existingIndex == -1) return;

    final current = state.items[existingIndex];
    if (current.qty <= 1) {
      removeItem(menuItemId);
      return;
    }

    final updated = [...state.items];
    updated[existingIndex] = current.copyWith(qty: current.qty - 1);
    state = state.copyWith(items: updated);
  }

  void removeItem(String menuItemId) {
    state = state.copyWith(
      items: state.items.where((i) => i.menuItem.id != menuItemId).toList(),
    );
  }

  void applyCoupon(CouponValidationModel coupon) {
    state = state.copyWith(appliedCoupon: coupon);
  }

  void removeCoupon() {
    state = state.copyWith(clearCoupon: true);
  }

  void clear() {
    state = const CartState();
  }
}
