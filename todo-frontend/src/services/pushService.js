// Push Notification Service for frontend
class PushNotificationService {
  constructor() {
    this.registration = null;
    this.subscription = null;
    this.isSupported = this.checkSupport();
  }

  // Check if push notifications are supported
  checkSupport() {
    return (
      'serviceWorker' in navigator &&
      'PushManager' in window &&
      'Notification' in window
    );
  }

  // Initialize service worker and push manager
  async init() {
    if (!this.isSupported) {
      console.warn('Push notifications are not supported in this browser');
      return false;
    }

    try {
      // Register service worker
      this.registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/'
      });

      // Wait for the service worker to be ready
      await navigator.serviceWorker.ready;

      // Check for existing subscription
      this.subscription = await this.registration.pushManager.getSubscription();

      return true;
    } catch (error) {
      console.error('Failed to initialize push notifications:', error);
      return false;
    }
  }

  // Request notification permission from user
  async requestPermission() {
    if (!this.isSupported) {
      throw new Error('Push notifications are not supported');
    }

    const permission = await Notification.requestPermission();

    if (permission !== 'granted') {
      throw new Error('Notification permission denied');
    }

    return permission;
  }

  // Subscribe to push notifications
  async subscribe(vapidPublicKey, { replace = false, isCurrent = () => true } = {}) {
    if (!this.registration) {
      throw new Error('Service worker not initialized');
    }

    try {
      const applicationServerKey = this.urlB64ToUint8Array(vapidPublicKey);
      const pushManager = this.registration.pushManager;
      const previous = await pushManager.getSubscription();
      if (!isCurrent()) return null;
      this.subscription = previous;

      if (previous) {
        if (!replace && !this.isExpired(previous) && this.usesServerKey(previous, applicationServerKey)) {
          return previous;
        }
        await this.unsubscribe();
      }
      if (!isCurrent()) return null;
      this.subscription = await pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey
      });
      return this.subscription;
    } catch (error) {
      console.error('Failed to subscribe to push notifications:', error);
      throw error;
    }
  }

  usesServerKey(subscription, applicationServerKey) {
    const previousKey = subscription.options?.applicationServerKey;
    if (!previousKey) return true;
    const bytes = new Uint8Array(previousKey);
    return bytes.length === applicationServerKey.length &&
      bytes.every((value, index) => value === applicationServerKey[index]);
  }

  isExpired(subscription) {
    return subscription.expirationTime != null && subscription.expirationTime <= Date.now();
  }

  // Unsubscribe from push notifications
  async unsubscribe() {
    if (!this.subscription) {
      return true;
    }

    try {
      const result = await this.subscription.unsubscribe();
      if (!result) throw new Error('Browser subscription could not be removed.');
      this.subscription = null;
      return result;
    } catch (error) {
      console.error('Failed to unsubscribe from push notifications:', error);
      throw error;
    }
  }

  // Get current subscription
  getSubscription() {
    return this.subscription;
  }

  // Check if user is subscribed
  isSubscribed() {
    return this.subscription !== null;
  }

  // Get notification permission status
  getPermissionStatus() {
    return Notification.permission;
  }

  async backendRequest(path, body, token = localStorage.getItem('jwtToken')) {
    const apiBase = (process.env.REACT_APP_API_BASE_URL || '').replace(/\/$/, '');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const options = body === undefined ? (token ? { headers } : {}) : {
      method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    };
    if (path === 'public-key') options.cache = 'no-store';
    const response = await fetch(`${apiBase}/api/push/${path}`, options);
    if (response.status === 401) throw new Error('Sign in again to manage push notifications.');
    let data = {};
    try { data = await response.json(); } catch { /* Non-JSON failure responses use a safe message. */ }
    if (!response.ok) throw new Error(data.error || 'Unable to update push notifications. Check your session and connection.');
    return data;
  }

  async getBrowserSubscription() {
    if (!this.isSupported) return null;
    const registration = await navigator.serviceWorker.getRegistration('/');
    return registration ? registration.pushManager.getSubscription() : null;
  }

  async isRegistered(subscription, token) {
    if (!subscription || !token || this.isExpired(subscription)) return false;
    const registrations = await this.getRegistrations(token);
    if (!registrations.some(item => item.endpoint === subscription.endpoint)) return false;
    if (!subscription.options?.applicationServerKey) return true;
    return this.usesServerKey(subscription, this.urlB64ToUint8Array(await this.getVapidPublicKey()));
  }

  async getRegistrations(token) {
    return this.backendRequest('subscriptions', undefined, token);
  }

  async registerWithBackend(subscription = this.subscription, token) {
    if (!subscription) throw new Error('No active subscription');
    return this.backendRequest('subscribe', subscription.toJSON(), token);
  }

  async unregisterFromBackend(subscription = this.subscription, token) {
    if (!subscription) return;
    await this.backendRequest('unsubscribe', { endpoint: subscription.endpoint }, token);
  }

  // Utility function to convert VAPID key
  urlB64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }

  async getVapidPublicKey() {
    const data = await this.backendRequest('public-key', undefined, null);
    if (typeof data.publicKey !== 'string' || !data.publicKey) throw new Error('Push identity is unavailable. Try reconnecting later.');
    return data.publicKey;
  }

}

// Export singleton instance
const pushNotificationService = new PushNotificationService();
export default pushNotificationService;
