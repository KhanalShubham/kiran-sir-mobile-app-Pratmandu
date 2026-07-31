import 'package:pratmandu/features/menu/data/models/menu_item_model.dart';

class CartItem {
  final MenuItemModel menuItem;
  final int qty;

  const CartItem({required this.menuItem, required this.qty});

  double get lineTotal => menuItem.price * qty;

  CartItem copyWith({int? qty}) {
    return CartItem(menuItem: menuItem, qty: qty ?? this.qty);
  }
}
