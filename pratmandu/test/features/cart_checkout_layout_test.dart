import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:pratmandu/features/cart/domain/entities/cart_item.dart';
import 'package:pratmandu/features/cart/presentation/pages/cart_page.dart';
import 'package:pratmandu/features/cart/presentation/state/cart_notifier.dart';
import 'package:pratmandu/features/menu/data/models/menu_item_model.dart';
import 'package:pratmandu/features/orders/presentation/pages/checkout_page.dart';

void main() {
  final sampleMenuItem = MenuItemModel(
    id: '1',
    restaurantId: 'r1',
    name: 'Super Long Special Delicacy Gourmet Burger Combo Extra Cheese',
    price: 450,
    category: 'Fast Food',
    image: '',
    isAvailable: true,
  );

  Widget createCartWidget({required Size screenSize}) {
    final cartState = CartState(
      items: [
        CartItem(menuItem: sampleMenuItem, qty: 2),
      ],
    );

    return ProviderScope(
      overrides: [
        cartProvider.overrideWith((ref) => _DummyCartNotifier(cartState)),
      ],
      child: MaterialApp(
        home: MediaQuery(
          data: MediaQueryData(size: screenSize),
          child: const CartPage(),
        ),
      ),
    );
  }

  Widget createCheckoutWidget({required Size screenSize}) {
    final cartState = CartState(
      items: [
        CartItem(menuItem: sampleMenuItem, qty: 2),
      ],
    );

    return ProviderScope(
      overrides: [
        cartProvider.overrideWith((ref) => _DummyCartNotifier(cartState)),
      ],
      child: MaterialApp(
        home: MediaQuery(
          data: MediaQueryData(size: screenSize),
          child: const CheckoutPage(),
        ),
      ),
    );
  }

  group('Cart & Checkout Layout Responsive Tests', () {
    testWidgets('CartPage renders without overflow on narrow device (360x640)', (tester) async {
      await tester.binding.setSurfaceSize(const Size(360, 640));
      await tester.pumpWidget(createCartWidget(screenSize: const Size(360, 640)));
      await tester.pump();

      expect(find.text('Cart'), findsOneWidget);
      expect(find.text('Proceed to Checkout'), findsOneWidget);
      expect(tester.takeException(), isNull);
    });

    testWidgets('CheckoutPage renders without overflow on narrow device (360x640)', (tester) async {
      await tester.binding.setSurfaceSize(const Size(360, 640));
      await tester.pumpWidget(createCheckoutWidget(screenSize: const Size(360, 640)));
      await tester.pump();

      expect(find.text('Checkout'), findsOneWidget);
      expect(find.text('Place Order'), findsOneWidget);
      expect(find.text('Delivery address'), findsOneWidget);
      expect(find.text('Payment method'), findsOneWidget);
      expect(find.text('Order summary'), findsOneWidget);
      expect(tester.takeException(), isNull);
    });
  });
}

class _DummyCartNotifier extends CartNotifier {
  _DummyCartNotifier(CartState initialState) : super() {
    state = initialState;
  }
}
