import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:package_info_plus/package_info_plus.dart';
import 'package:share_plus/share_plus.dart';
import 'package:url_launcher/url_launcher.dart';

import 'package:pratmandu/features/auth/data/models/user_model.dart';
import 'package:pratmandu/features/auth/data/repositories/auth_repository.dart';
import 'package:pratmandu/features/auth/presentation/state/auth_notifier.dart';
import 'package:pratmandu/features/orders/presentation/pages/my_orders_page.dart';
import 'package:pratmandu/shared/widgets/app_card.dart';
import 'package:pratmandu/shared/widgets/app_snackbar.dart';
import 'package:pratmandu/shared/widgets/confirm_dialog.dart';
import 'package:pratmandu/shared/widgets/empty_state_view.dart';
import 'package:pratmandu/shared/widgets/section_header.dart';
import 'package:pratmandu/app/theme/theme_mode_notifier.dart';

/// Local, in-memory saved-address list. Seeded from the user's `address`
/// field on first read; add/remove/edit here never touch the backend -
/// there is no saved-addresses API today, per product brief.
final savedAddressesProvider = StateProvider<List<String>>((ref) => []);

/// Local-only notification preference toggle (no backend today).
final notificationsEnabledProvider = StateProvider<bool>((ref) => true);

/// Redesigned Profile tab.
///
/// Extracted out of `dashboard_page.dart`'s old `_ProfileTab` - keeps every
/// backend-backed action (edit profile, change password, delete account)
/// calling the exact same [IAuthRepository] methods, but reorganizes the
/// screen into logical card sections and adds a batch of local/static
/// cosmetic entries (membership, rewards, addresses, payment methods,
/// notifications, wishlist, language, help/support/privacy/terms/about,
/// app version, invite, rate app, dark mode, admin entry) as specified by
/// the product brief - none of these call any API.
class ProfilePage extends ConsumerStatefulWidget {
  const ProfilePage({super.key});

  @override
  ConsumerState<ProfilePage> createState() => _ProfilePageState();
}

class _ProfilePageState extends ConsumerState<ProfilePage> {
  bool _obscureCurrentPassword = true;
  bool _obscureNewPassword = true;
  bool _obscureDeletePassword = true;
  String _appVersion = '';

  @override
  void initState() {
    super.initState();
    _loadAppVersion();
    // Seed the local saved-addresses list from the user's existing address
    // once auth state is available.
    Future.microtask(_seedAddresses);
  }

  Future<void> _loadAppVersion() async {
    try {
      final info = await PackageInfo.fromPlatform();
      if (!mounted) return;
      setState(() => _appVersion = '${info.version} (${info.buildNumber})');
    } catch (_) {
      if (!mounted) return;
      setState(() => _appVersion = 'unknown');
    }
  }

  void _seedAddresses() {
    final user = ref.read(authNotifierProvider).value;
    final address = user?.address.trim() ?? '';
    if (address.isEmpty) return;
    final current = ref.read(savedAddressesProvider);
    if (current.isEmpty) {
      ref.read(savedAddressesProvider.notifier).state = [address];
    }
  }

  Future<void> _showEditProfileDialog(UserModel user) async {
    final fullnameController = TextEditingController(text: user.fullname);
    final phoneController = TextEditingController(text: user.phone);
    final addressController = TextEditingController(text: user.address);

    final saved = await showDialog<bool>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        title: const Text('Edit profile'),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              _dialogField(controller: fullnameController, label: 'Full name'),
              const SizedBox(height: 12),
              _dialogField(controller: phoneController, label: 'Phone'),
              const SizedBox(height: 12),
              _dialogField(controller: addressController, label: 'Address'),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(dialogContext, false),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(dialogContext, true),
            child: const Text('Save'),
          ),
        ],
      ),
    );

    if (saved != true || !mounted) return;

    final repo = ref.read(authRepositoryProvider);
    final result = await repo.updateProfile(
      fullname: fullnameController.text.trim(),
      phone: phoneController.text.trim(),
      address: addressController.text.trim(),
    );
    if (!mounted) return;

    result.fold(
      (failure) => AppSnackbar.error(context, failure.message),
      (_) {
        AppSnackbar.success(context, 'Profile updated');
        ref.read(authNotifierProvider.notifier).refresh();
      },
    );
  }

  Future<void> _showChangePasswordDialog() async {
    final currentController = TextEditingController();
    final newController = TextEditingController();

    final confirmed = await showDialog<bool>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        title: const Text('Change password'),
        content: StatefulBuilder(
          builder: (context, setDialogState) {
            return Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                _dialogField(
                  controller: currentController,
                  label: 'Current password',
                  obscureText: _obscureCurrentPassword,
                  onToggleObscure: () => setDialogState(
                    () => _obscureCurrentPassword = !_obscureCurrentPassword,
                  ),
                ),
                const SizedBox(height: 12),
                _dialogField(
                  controller: newController,
                  label: 'New password',
                  obscureText: _obscureNewPassword,
                  onToggleObscure: () => setDialogState(
                    () => _obscureNewPassword = !_obscureNewPassword,
                  ),
                ),
              ],
            );
          },
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(dialogContext, false),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(dialogContext, true),
            child: const Text('Update'),
          ),
        ],
      ),
    );

    if (confirmed != true || !mounted) return;

    final repo = ref.read(authRepositoryProvider);
    final result = await repo.changePassword(
      currentPassword: currentController.text,
      newPassword: newController.text,
    );
    if (!mounted) return;

    result.fold(
      (failure) => AppSnackbar.error(context, failure.message),
      (_) => AppSnackbar.success(context, 'Password updated'),
    );
  }

  Future<void> _showDeleteAccountDialog() async {
    final passwordController = TextEditingController();

    final confirmed = await showDialog<bool>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        title: const Text('Delete account'),
        content: StatefulBuilder(
          builder: (context, setDialogState) {
            return Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Text('This cannot be undone. Enter your password to confirm.'),
                const SizedBox(height: 12),
                _dialogField(
                  controller: passwordController,
                  label: 'Password',
                  obscureText: _obscureDeletePassword,
                  onToggleObscure: () => setDialogState(
                    () => _obscureDeletePassword = !_obscureDeletePassword,
                  ),
                ),
              ],
            );
          },
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(dialogContext, false),
            child: const Text('Cancel'),
          ),
          FilledButton(
            style: FilledButton.styleFrom(backgroundColor: Theme.of(context).colorScheme.error),
            onPressed: () => Navigator.pop(dialogContext, true),
            child: const Text('Delete'),
          ),
        ],
      ),
    );

    if (confirmed != true || !mounted) return;

    final repo = ref.read(authRepositoryProvider);
    final result = await repo.deleteAccount(passwordController.text);
    if (!mounted) return;

    await result.fold(
      (failure) async => AppSnackbar.error(context, failure.message),
      (_) async {
        await ref.read(authNotifierProvider.notifier).clear();
        if (!mounted) return;
        context.go('/login');
      },
    );
  }

  Future<void> _handleLogout() async {
    final confirmed = await showConfirmDialog(
      context,
      title: 'Confirm Logout',
      message: 'Are you sure you want to logout?',
      confirmLabel: 'Logout',
      isDestructive: true,
    );
    if (!confirmed || !mounted) return;

    await ref.read(authNotifierProvider.notifier).clear();
    if (!mounted) return;
    context.go('/login');
  }

  Future<void> _showAddAddressDialog() async {
    final controller = TextEditingController();
    final added = await showDialog<bool>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        title: const Text('Add address'),
        content: _dialogField(controller: controller, label: 'Address'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(dialogContext, false),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(dialogContext, true),
            child: const Text('Add'),
          ),
        ],
      ),
    );

    if (added != true || !mounted) return;
    final text = controller.text.trim();
    if (text.isEmpty) return;

    ref.read(savedAddressesProvider.notifier).state = [
      ...ref.read(savedAddressesProvider),
      text,
    ];
  }

  void _removeAddress(int index) {
    final current = [...ref.read(savedAddressesProvider)];
    current.removeAt(index);
    ref.read(savedAddressesProvider.notifier).state = current;
  }

  void _showStaticContentDialog(String title, String content) {
    showDialog(
      context: context,
      builder: (dialogContext) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        title: Text(title),
        content: SingleChildScrollView(child: Text(content)),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(dialogContext),
            child: const Text('Close'),
          ),
        ],
      ),
    );
  }

  void _showWishlistPlaceholder() {
    showDialog(
      context: context,
      builder: (dialogContext) => Dialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: SizedBox(
            height: 220,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Expanded(
                  child: EmptyStateView(
                    icon: Icons.favorite_border_rounded,
                    title: 'Wishlist coming soon',
                    subtitle: 'Save your favorite restaurants and dishes here.',
                  ),
                ),
                TextButton(
                  onPressed: () => Navigator.pop(dialogContext),
                  child: const Text('Close'),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Future<void> _inviteFriends() async {
    await Share.share(
      'Join me on Pratmandu for great food delivered fast! '
      'Download the app and use it with me.',
    );
  }

  Future<void> _rateApp() async {
    final uri = Uri.parse('https://play.google.com/store/apps/details?id=com.pratmandu.app');
    final canLaunch = await canLaunchUrl(uri);
    if (!canLaunch) {
      if (!mounted) return;
      AppSnackbar.info(context, 'Rating is not available in this build');
      return;
    }
    await launchUrl(uri, mode: LaunchMode.externalApplication);
  }

  static Widget _dialogField({
    required TextEditingController controller,
    required String label,
    bool obscureText = false,
    VoidCallback? onToggleObscure,
  }) {
    return TextField(
      controller: controller,
      obscureText: obscureText,
      decoration: InputDecoration(
        labelText: label,
        suffixIcon: onToggleObscure == null
            ? null
            : IconButton(
                onPressed: onToggleObscure,
                icon: Icon(
                  obscureText ? Icons.visibility_off_outlined : Icons.visibility_outlined,
                ),
              ),
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authNotifierProvider);
    final theme = Theme.of(context);

    return Scaffold(
      body: RefreshIndicator(
        onRefresh: () async {
          await ref.read(authNotifierProvider.notifier).refresh();
        },
        child: authState.when(
          loading: () => const Center(child: CircularProgressIndicator()),
          error: (error, _) => SingleChildScrollView(
            physics: const AlwaysScrollableScrollPhysics(),
            child: SizedBox(
              height: MediaQuery.of(context).size.height * 0.7,
              child: Center(child: Text('Failed to load profile: $error')),
            ),
          ),
          data: (user) {
            if (user == null) {
              return SingleChildScrollView(
                physics: const AlwaysScrollableScrollPhysics(),
                child: SizedBox(
                  height: MediaQuery.of(context).size.height * 0.7,
                  child: const Center(child: Text('Not logged in')),
                ),
              );
            }
            return _buildProfile(context, theme, user);
          },
        ),
      ),
    );
  }

  Widget _buildProfile(BuildContext context, ThemeData theme, UserModel user) {
    final notificationsEnabled = ref.watch(notificationsEnabledProvider);
    final savedAddresses = ref.watch(savedAddressesProvider);
    final themeMode = ref.watch(themeModeProvider);
    final isAdmin = user.isAdmin;
    final initial = user.fullname.trim().isNotEmpty ? user.fullname.trim()[0].toUpperCase() : '?';

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        // ---- Profile header ----
        AppCard(
          child: Row(
            children: [
              CircleAvatar(
                radius: 32,
                backgroundColor: theme.colorScheme.primary,
                child: Text(
                  initial,
                  style: theme.textTheme.headlineSmall?.copyWith(color: theme.colorScheme.onPrimary),
                ),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(user.fullname, style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.bold)),
                    const SizedBox(height: 2),
                    Text(user.email, style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
                    if (user.phone.isNotEmpty)
                      Text(user.phone, style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
                  ],
                ),
              ),
              IconButton(
                icon: const Icon(Icons.edit_outlined),
                onPressed: () => _showEditProfileDialog(user),
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),

        // ---- Account section ----
        const SectionHeader(title: 'Account', actionLabel: '', onActionTap: null),
        AppCard(
          padding: EdgeInsets.zero,
          child: Column(
            children: [
              const ListTile(
                leading: Icon(Icons.workspace_premium_outlined),
                title: Text('Membership'),
                trailing: Chip(label: Text('Bronze')),
              ),
              const Divider(height: 1),
              const ListTile(
                leading: Icon(Icons.stars_outlined),
                title: Text('Reward points'),
                trailing: Text('0'),
              ),
              const Divider(height: 1),
              ListTile(
                leading: const Icon(Icons.receipt_long_outlined),
                title: const Text('Order history'),
                trailing: const Icon(Icons.chevron_right),
                onTap: () => Navigator.push(
                  context,
                  MaterialPageRoute(builder: (_) => const MyOrdersPage()),
                ),
              ),
              const Divider(height: 1),
              ListTile(
                leading: const Icon(Icons.lock_outline),
                title: const Text('Security settings'),
                subtitle: const Text('Change password'),
                trailing: const Icon(Icons.chevron_right),
                onTap: _showChangePasswordDialog,
              ),
              if (isAdmin) ...[
                const Divider(height: 1),
                ListTile(
                  leading: Icon(Icons.admin_panel_settings_outlined, color: theme.colorScheme.primary),
                  title: const Text('Admin Dashboard'),
                  trailing: const Icon(Icons.chevron_right),
                  onTap: () => context.go('/admin'),
                ),
              ],
            ],
          ),
        ),
        const SizedBox(height: 16),

        // ---- Addresses & payments ----
        const SectionHeader(title: 'Saved Addresses', actionLabel: 'Add', onActionTap: null),
        AppCard(
          padding: EdgeInsets.zero,
          child: Column(
            children: [
              if (savedAddresses.isEmpty)
                const ListTile(
                  leading: Icon(Icons.location_on_outlined),
                  title: Text('No saved addresses yet'),
                )
              else
                ...List.generate(savedAddresses.length, (index) {
                  return Column(
                    children: [
                      if (index > 0) const Divider(height: 1),
                      ListTile(
                        leading: const Icon(Icons.location_on_outlined),
                        title: Text(savedAddresses[index]),
                        trailing: IconButton(
                          icon: const Icon(Icons.delete_outline),
                          onPressed: () => _removeAddress(index),
                        ),
                      ),
                    ],
                  );
                }),
              const Divider(height: 1),
              ListTile(
                leading: const Icon(Icons.add_location_alt_outlined),
                title: const Text('Add new address'),
                onTap: _showAddAddressDialog,
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),

        AppCard(
          padding: EdgeInsets.zero,
          child: Column(
            children: const [
              ListTile(
                leading: Icon(Icons.payments_outlined),
                title: Text('Payment Methods'),
                subtitle: Text('Cash on Delivery'),
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),

        // ---- Preferences section ----
        const SectionHeader(title: 'Preferences', actionLabel: '', onActionTap: null),
        AppCard(
          padding: EdgeInsets.zero,
          child: Column(
            children: [
              SwitchListTile(
                secondary: const Icon(Icons.notifications_outlined),
                title: const Text('Notifications'),
                value: notificationsEnabled,
                onChanged: (value) => ref.read(notificationsEnabledProvider.notifier).state = value,
              ),
              const Divider(height: 1),
              SwitchListTile(
                secondary: const Icon(Icons.dark_mode_outlined),
                title: const Text('Dark mode'),
                value: themeMode == ThemeMode.dark,
                onChanged: (_) => ref.read(themeModeProvider.notifier).toggle(),
              ),
              const Divider(height: 1),
              ListTile(
                leading: const Icon(Icons.favorite_border_rounded),
                title: const Text('Wishlist'),
                trailing: const Icon(Icons.chevron_right),
                onTap: _showWishlistPlaceholder,
              ),
              const Divider(height: 1),
              const ListTile(
                leading: Icon(Icons.language_outlined),
                title: Text('Language'),
                trailing: Text('English'),
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),

        // ---- Support section ----
        const SectionHeader(title: 'Support', actionLabel: '', onActionTap: null),
        AppCard(
          padding: EdgeInsets.zero,
          child: Column(
            children: [
              ListTile(
                leading: const Icon(Icons.help_outline),
                title: const Text('Help & Support'),
                onTap: () => _showStaticContentDialog(
                  'Help & Support',
                  'Need a hand with an order, payment, or your account? Our support '
                      'team is here to help with anything from tracking a delivery to '
                      'resolving a billing question.\n\n'
                      'For the fastest response, reach out through the in-app chat or '
                      'email support@pratmandu.app with your order number. We typically '
                      'reply within a few hours during business days.',
                ),
              ),
              const Divider(height: 1),
              ListTile(
                leading: const Icon(Icons.privacy_tip_outlined),
                title: const Text('Privacy Policy'),
                onTap: () => _showStaticContentDialog(
                  'Privacy Policy',
                  'Pratmandu collects only the information needed to process your '
                      'orders and improve your experience, such as your name, contact '
                      'details, delivery address, and order history.\n\n'
                      'We never sell your personal data to third parties. Information '
                      'is shared only with delivery partners and payment processors as '
                      'required to fulfil your orders.',
                ),
              ),
              const Divider(height: 1),
              ListTile(
                leading: const Icon(Icons.description_outlined),
                title: const Text('Terms & Conditions'),
                onTap: () => _showStaticContentDialog(
                  'Terms & Conditions',
                  'By using Pratmandu, you agree to place orders in good faith and '
                      'provide accurate delivery information. Prices and availability '
                      'are set by individual restaurant partners and may change without '
                      'notice.\n\n'
                      'Pratmandu acts as a platform connecting you with restaurants and '
                      'delivery partners, and is not responsible for delays caused by '
                      'circumstances outside our control.',
                ),
              ),
              const Divider(height: 1),
              ListTile(
                leading: const Icon(Icons.info_outline),
                title: const Text('About'),
                onTap: () => _showStaticContentDialog(
                  'About Pratmandu',
                  'Pratmandu connects hungry customers with the best local restaurants, '
                      'making it simple to browse menus, order food, and track delivery '
                      'in real time.\n\n'
                      'We are a small team passionate about great food and reliable '
                      'service, and we are always working on new features to make your '
                      'ordering experience better.',
                ),
              ),
              const Divider(height: 1),
              ListTile(
                leading: const Icon(Icons.share_outlined),
                title: const Text('Invite Friends'),
                onTap: _inviteFriends,
              ),
              const Divider(height: 1),
              ListTile(
                leading: const Icon(Icons.star_border_rounded),
                title: const Text('Rate App'),
                onTap: _rateApp,
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),

        // ---- About / version ----
        AppCard(
          padding: EdgeInsets.zero,
          child: ListTile(
            leading: const Icon(Icons.info_outline),
            title: const Text('App Version'),
            trailing: Text(_appVersion.isEmpty ? '...' : _appVersion),
          ),
        ),
        const SizedBox(height: 16),

        // ---- Danger zone ----
        AppCard(
          padding: EdgeInsets.zero,
          child: Column(
            children: [
              ListTile(
                leading: Icon(Icons.delete_outline, color: theme.colorScheme.error),
                title: Text('Delete account', style: TextStyle(color: theme.colorScheme.error)),
                onTap: _showDeleteAccountDialog,
              ),
              const Divider(height: 1),
              ListTile(
                leading: Icon(Icons.logout, color: theme.colorScheme.error),
                title: Text('Logout', style: TextStyle(color: theme.colorScheme.error)),
                onTap: _handleLogout,
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
      ],
    );
  }
}
