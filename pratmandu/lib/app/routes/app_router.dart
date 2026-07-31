import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import 'package:pratmandu/features/admin/presentation/pages/admin_dashboard_page.dart';
import 'package:pratmandu/features/auth/presentation/pages/login_page.dart';
import 'package:pratmandu/features/auth/presentation/pages/signup_page.dart';
import 'package:pratmandu/features/auth/presentation/state/auth_notifier.dart';
import 'package:pratmandu/features/dashboard/presentation/pages/dashboard_page.dart';
import 'package:pratmandu/features/splash/presentation/pages/splash_page.dart';

/// Root [GoRouter] for the app.
final routerProvider = Provider<GoRouter>((ref) {
  final authState = ref.watch(authNotifierProvider);

  return GoRouter(
    initialLocation: '/splash',
    routes: [
      GoRoute(path: '/splash', builder: (context, state) => const SplashPage()),
      GoRoute(path: '/login', builder: (context, state) => const LoginPage()),
      GoRoute(path: '/signup', builder: (context, state) => const SignupScreen()),
      GoRoute(path: '/dashboard', builder: (context, state) => const DashboardScreen()),
      GoRoute(
        path: '/admin',
        builder: (context, state) => const AdminDashboardPage(),
      ),
    ],
    redirect: (context, state) {
      final location = state.matchedLocation;

      // Auth state hasn't resolved yet (still reading session storage) -
      // park on splash until it does.
      if (authState.isLoading) {
        return location == '/splash' ? null : '/splash';
      }

      final user = authState.value;
      final isAuthed = user != null;
      final goingToAuthPages = location == '/login' || location == '/signup';

      if (!isAuthed) {
        // Not logged in: only allow the auth pages (and splash while it settles);
        // everything else bounces to /login.
        if (goingToAuthPages || location == '/splash') return null;
        return '/login';
      }

      // Logged in: keep users off the auth/splash screens.
      if (goingToAuthPages || location == '/splash') {
        return '/dashboard';
      }

      // Admin-only branch guard.
      if (location.startsWith('/admin') && !user.isAdmin) {
        return '/dashboard';
      }

      return null;
    },
  );
});
