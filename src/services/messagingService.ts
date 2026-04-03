import * as Linking from 'expo-linking';
import { Platform } from 'react-native';

/**
 * MessagingService handles free, client-side, zero-backend notifications.
 * Uses Deep Linking for WhatsApp and generic SMTP/App bridges for Email.
 */
export class MessagingService {
  /**
   * Send a WhatsApp message to a specific number.
   * This opens the WhatsApp application with the message pre-filled.
   */
  static async sendWhatsAppNotification(phone: string, message: string): Promise<void> {
    // Sanitise phone number (remove +, spaces, etc.)
    const cleanPhone = phone.replace(/[^\d]/g, '');
    const url = `whatsapp://send?phone=${cleanPhone}&text=${encodeURIComponent(message)}`;
    
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      // Fallback to web link if app isn't installed
      const webUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
      await Linking.openURL(webUrl);
    }
  }

  /**
   * Send a free email notification using the EmailJS bridge or mailto if preferred.
   * Note: Truly automated backend-less email requires a client-side API key.
   */
  static async sendEmailNotification(email: string, subject: string, body: string): Promise<void> {
    if (Platform.OS === 'web') {
      // For web, use the mailto protocol for 100% free/serverless experience
      const url = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      await Linking.openURL(url);
    } else {
      // For mobile, similarly use the default mail app
      const url = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      await Linking.openURL(url);
    }
  }
}
