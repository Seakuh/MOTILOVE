import 'package:flutter/material.dart';
import '../../core/services/api_service.dart';
import '../../core/models/message.dart';
import '../../core/constants/categories.dart';
import '../../core/theme/app_spacing.dart';

class MessageDetailScreen extends StatefulWidget {
  final String messageId;

  const MessageDetailScreen({super.key, required this.messageId});

  @override
  State<MessageDetailScreen> createState() => _MessageDetailScreenState();
}

class _MessageDetailScreenState extends State<MessageDetailScreen> {
  Message? _message;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadMessage();
  }

  Future<void> _loadMessage() async {
    setState(() => _isLoading = true);
    try {
      final message = await ApiService().getMessageById(widget.messageId);
      setState(() {
        _message = message;
        _isLoading = false;
      });
    } catch (e) {
      setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return const Scaffold(body: Center(child: CircularProgressIndicator()));
    }

    if (_message == null) {
      return const Scaffold(body: Center(child: Text('Message not found')));
    }

    final config = getCategoryConfig(_message!.category);

    return Scaffold(
      appBar: AppBar(title: const Text('Message')),
      body: Padding(
        padding: const EdgeInsets.all(AppSpacing.lg),
        child: Card(
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
            side: BorderSide(color: config.color, width: AppSpacing.borderThick),
          ),
          child: Padding(
            padding: const EdgeInsets.all(AppSpacing.xl),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Row(
                  children: [
                    Text(config.emoji, style: const TextStyle(fontSize: 32)),
                    const SizedBox(width: AppSpacing.sm),
                    Text(config.label,
                        style: Theme.of(context).textTheme.titleMedium),
                  ],
                ),
                const SizedBox(height: AppSpacing.lg),
                Text('From: ${_message!.sender?.username ?? 'Unknown'}',
                    style: Theme.of(context).textTheme.bodyMedium),
                const SizedBox(height: AppSpacing.xl),
                Text(_message!.text,
                    style: Theme.of(context).textTheme.bodyLarge),
                const SizedBox(height: AppSpacing.xl),
                Text(
                  _formatDateTime(_message!.createdAt),
                  style: Theme.of(context).textTheme.bodySmall,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  String _formatDateTime(DateTime dt) {
    return '${dt.day}/${dt.month}/${dt.year} at ${dt.hour}:${dt.minute.toString().padLeft(2, '0')}';
  }
}
