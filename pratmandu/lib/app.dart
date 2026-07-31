import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:pratmandu/app/routes/app_router.dart';
import 'package:pratmandu/app/theme/app_theme.dart';
import 'package:pratmandu/app/theme/theme_mode_notifier.dart';

class App extends ConsumerWidget {
  const App({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final router = ref.watch(routerProvider);
    final themeMode = ref.watch(themeModeProvider);

    return MaterialApp.router(
      debugShowCheckedModeBanner: false,
      title: 'Pratmandu',
      theme: AppTheme.lightTheme,
      darkTheme: AppTheme.darkTheme,
      themeMode: themeMode,
      routerConfig: router,
      // This UI uses fixed-size cards/badges designed around a normal text
      // scale. Letting the OS accessibility "larger text" setting apply
      // without limit (it can go well past 2x) breaks those layouts, so we
      // clamp it to a range the custom widgets can actually absorb.
      builder: (context, child) {
        final clamped = MediaQuery.textScalerOf(context).clamp(
          minScaleFactor: 0.85,
          maxScaleFactor: 1.3,
        );
        return MediaQuery(
          data: MediaQuery.of(context).copyWith(textScaler: clamped),
          child: child!,
        );
      },
    );
  }
}
