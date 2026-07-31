import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:pratmandu/features/reviews/data/models/review_model.dart';
import 'package:pratmandu/features/reviews/data/repositories/review_repository.dart';

class ReviewsSection extends ConsumerStatefulWidget {
  final String restaurantId;

  const ReviewsSection({super.key, required this.restaurantId});

  @override
  ConsumerState<ReviewsSection> createState() => _ReviewsSectionState();
}

class _ReviewsSectionState extends ConsumerState<ReviewsSection> {
  bool _isLoading = true;
  String? _error;
  List<ReviewModel> _reviews = [];
  double _avgRating = 0;
  int _count = 0;

  int _newRating = 5;
  final _commentController = TextEditingController();
  bool _isSubmitting = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _commentController.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() => _isLoading = true);
    final repo = ref.read(reviewRepositoryProvider);
    final result = await repo.getByRestaurant(widget.restaurantId);
    if (!mounted) return;

    result.fold(
      (failure) => setState(() {
        _error = failure.message;
        _isLoading = false;
      }),
      (data) => setState(() {
        _reviews = data.reviews;
        _avgRating = data.avgRating;
        _count = data.count;
        _error = null;
        _isLoading = false;
      }),
    );
  }

  Future<void> _submitReview() async {
    setState(() => _isSubmitting = true);
    final repo = ref.read(reviewRepositoryProvider);
    final result = await repo.submitReview(
      restaurantId: widget.restaurantId,
      rating: _newRating,
      comment: _commentController.text.trim(),
    );
    if (!mounted) return;
    setState(() => _isSubmitting = false);

    result.fold(
      (failure) => ScaffoldMessenger.of(context)
          .showSnackBar(SnackBar(content: Text(failure.message))),
      (_) {
        _commentController.clear();
        ScaffoldMessenger.of(context)
            .showSnackBar(const SnackBar(content: Text('Review submitted')));
        _load();
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return const Padding(
        padding: EdgeInsets.symmetric(vertical: 20),
        child: Center(child: CircularProgressIndicator(color: Color(0xFFE53935))),
      );
    }

    if (_error != null) {
      return Padding(
        padding: const EdgeInsets.symmetric(vertical: 12),
        child: Text(_error!, style: const TextStyle(color: Colors.grey)),
      );
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            const Text('Reviews', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
            const SizedBox(width: 8),
            if (_count > 0) ...[
              const Icon(Icons.star, color: Colors.orange, size: 16),
              const SizedBox(width: 2),
              Text('${_avgRating.toStringAsFixed(1)} ($_count)'),
            ],
          ],
        ),
        const SizedBox(height: 12),

        // Leave a review
        Row(
          children: List.generate(5, (i) {
            final starIndex = i + 1;
            return IconButton(
              onPressed: () => setState(() => _newRating = starIndex),
              icon: Icon(
                starIndex <= _newRating ? Icons.star : Icons.star_border,
                color: Colors.orange,
              ),
              padding: EdgeInsets.zero,
              constraints: const BoxConstraints(minWidth: 32),
            );
          }),
        ),
        TextField(
          controller: _commentController,
          decoration: const InputDecoration(
            hintText: 'Write a comment (optional)',
            border: OutlineInputBorder(),
          ),
          maxLines: 2,
        ),
        const SizedBox(height: 8),
        SizedBox(
          width: double.infinity,
          child: ElevatedButton(
            onPressed: _isSubmitting ? null : _submitReview,
            style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFFE53935)),
            child: _isSubmitting
                ? const SizedBox(
                    height: 18,
                    width: 18,
                    child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                  )
                : const Text('Submit review', style: TextStyle(color: Colors.white)),
          ),
        ),
        const SizedBox(height: 16),

        if (_reviews.isEmpty)
          const Text('No reviews yet', style: TextStyle(color: Colors.grey))
        else
          ..._reviews.map(
            (r) => Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          r.userFullname,
                          style: const TextStyle(fontWeight: FontWeight.bold),
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                      const SizedBox(width: 8),
                      Row(
                        children: List.generate(
                          5,
                          (i) => Icon(
                            i < r.rating ? Icons.star : Icons.star_border,
                            color: Colors.orange,
                            size: 14,
                          ),
                        ),
                      ),
                    ],
                  ),
                  if (r.comment.isNotEmpty) Text(r.comment),
                ],
              ),
            ),
          ),
      ],
    );
  }
}
