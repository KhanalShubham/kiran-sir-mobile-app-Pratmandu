import 'package:flutter/material.dart';

/// Placeholder landing spot for the `/admin` route branch.
///
/// A later phase builds out the real admin dashboard (order management,
/// menu/category/coupon/banner CRUD, etc). For now this just proves the
/// `/admin` route + admin-only redirect guard works end-to-end.
class AdminDashboardPlaceholderPage extends StatelessWidget {
  const AdminDashboardPlaceholderPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Admin Dashboard')),
      body: const Center(
        child: Padding(
          padding: EdgeInsets.all(24),
          child: Text(
            'Admin dashboard coming soon.',
            textAlign: TextAlign.center,
          ),
        ),
      ),
    );
  }
}
