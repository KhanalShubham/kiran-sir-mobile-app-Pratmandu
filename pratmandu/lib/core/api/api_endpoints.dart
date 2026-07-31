/// Paths are relative to [AppConstants.baseUrl] (which already ends in `/api`),
/// mirroring the route prefixes mounted in `backend/server.js`.
class ApiEndpoints {
  ApiEndpoints._();

  static const register = '/auth/register';
  static const login = '/auth/login';
  static const me = '/auth/me';

  static const menu = '/menu';
  static const restaurants = '/restaurants';
  static const categories = '/categories';

  static const orders = '/orders';
  static const ordersCheckout = '/orders/checkout';
  static const ordersMine = '/orders/mine';

  static const coupons = '/coupons';
  static const couponsValidate = '/coupons/validate';

  static const reviews = '/reviews';
  static const banners = '/banners';
  static const announcements = '/announcements';
  static const settings = '/settings';
}
