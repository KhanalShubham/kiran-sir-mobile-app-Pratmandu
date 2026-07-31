import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import 'package:pratmandu/core/services/shake_detector_service.dart';
import 'package:pratmandu/core/services/step_counter_service.dart';
import 'package:pratmandu/features/auth/presentation/state/auth_notifier.dart';
import 'package:pratmandu/features/home/presentation/pages/explore_page.dart';
import 'package:pratmandu/features/orders/presentation/pages/my_orders_page.dart';
import 'package:pratmandu/features/profile/presentation/pages/profile_page.dart';
import 'package:pratmandu/screens/home_screen.dart';
import 'package:pratmandu/shared/widgets/confirm_dialog.dart';

class DashboardScreen extends ConsumerStatefulWidget {
  const DashboardScreen({super.key});

  @override
  ConsumerState<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends ConsumerState<DashboardScreen> {
  int _currentIndex = 0;
  ShakeDetectorService? _shakeDetectorService;
  StepCounterService? _stepCounterService;
  bool _isShowingLogoutDialog = false;

  late final List<Widget> _pages = [
    const HomeScreen(),
    const ExplorePage(),
    const MyOrdersPage(),
    const ProfilePage(),
  ];

  @override
  void initState() {
    super.initState();
    _initShakeDetector();
    _initStepCounter();
  }

  void _initShakeDetector() {
    _shakeDetectorService = ShakeDetectorService(
      onShake: _onPhoneShaken,
    );
    _shakeDetectorService?.startListening();
  }

  void _initStepCounter() {
    _stepCounterService = StepCounterService(
      onMilestone: _onStepMilestone,
      milestoneEvery: 10,
    );
    _stepCounterService?.startListening();
  }

  @override
  void dispose() {
    _shakeDetectorService?.stopListening();
    _stepCounterService?.stopListening();
    super.dispose();
  }

  Future<void> _onPhoneShaken() async {
    if (_isShowingLogoutDialog || !mounted) return;

    _isShowingLogoutDialog = true;
    final confirmed = await showConfirmDialog(
      context,
      title: 'Confirm Logout',
      message: 'Do you want to logout?',
      confirmLabel: 'Logout',
      cancelLabel: 'Cancel',
      isDestructive: true,
    );
    _isShowingLogoutDialog = false;

    if (confirmed && mounted) {
      await ref.read(authNotifierProvider.notifier).clear();
      if (mounted) {
        context.go('/login');
      }
    }
  }

  void _onStepMilestone(int totalSteps) {
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Row(
          children: [
            const Text('🚶', style: TextStyle(fontSize: 20)),
            const SizedBox(width: 10),
            Text(
              '$totalSteps steps today — keep it up!',
              style: const TextStyle(fontWeight: FontWeight.w600),
            ),
          ],
        ),
        backgroundColor: const Color(0xFF4CAF50),
        behavior: SnackBarBehavior.floating,
        margin: const EdgeInsets.all(16),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
        duration: const Duration(seconds: 3),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Scaffold(
      body: IndexedStack(
        index: _currentIndex,
        children: _pages,
      ),
      bottomNavigationBar: Container(
        decoration: BoxDecoration(
          color: theme.colorScheme.surface,
          boxShadow: [
            BoxShadow(
              color: Colors.black.withValues(alpha: 0.05),
              blurRadius: 16,
              offset: const Offset(0, -4),
            ),
          ],
        ),
        child: NavigationBar(
          selectedIndex: _currentIndex,
          indicatorColor: theme.colorScheme.primary.withValues(alpha: 0.15),
          onDestinationSelected: (index) {
            setState(() {
              _currentIndex = index;
            });
          },
          destinations: const [
            NavigationDestination(
              icon: Icon(Icons.home_outlined),
              selectedIcon: Icon(Icons.home_rounded),
              label: 'Home',
            ),
            NavigationDestination(
              icon: Icon(Icons.explore_outlined),
              selectedIcon: Icon(Icons.explore_rounded),
              label: 'Explore',
            ),
            NavigationDestination(
              icon: Icon(Icons.receipt_long_outlined),
              selectedIcon: Icon(Icons.receipt_long_rounded),
              label: 'Orders',
            ),
            NavigationDestination(
              icon: Icon(Icons.person_outline),
              selectedIcon: Icon(Icons.person_rounded),
              label: 'Profile',
            ),
          ],
        ),
      ),
    );
  }
}
