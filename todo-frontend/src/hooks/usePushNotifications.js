import { useContext, useState, useEffect, useCallback } from 'react';
import AuthContext from '../context/AuthContext';
import useCompletionGuard from './useCompletionGuard';
import pushService from '../services/pushService';

const usePushNotifications = () => {
  const { token } = useContext(AuthContext);
  const captureCompletion = useCompletionGuard();
  const isSupported = pushService.isSupported;
  const [registration, setRegistration] = useState({ isSubscribed: false, hasBrowserSubscription: false });
  const [permission, setPermission] = useState('default');
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [error, setError] = useState(null);

  const readRegistration = useCallback(async () => {
    const subscription = await pushService.getBrowserSubscription();
    return {
      isSubscribed: await pushService.isRegistered(subscription, token),
      hasBrowserSubscription: Boolean(subscription)
    };
  }, [token]);

  useEffect(() => {
    if (!isSupported || !token) {
      setIsInitializing(false);
      return;
    }
    let active = true;
    const initialize = async () => {
      try {
        setPermission(pushService.getPermissionStatus());
        if (!await pushService.init()) throw new Error('Failed to initialize push notifications');
        if (!active) return;
        const status = await readRegistration();
        if (active) setRegistration(status);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setIsInitializing(false);
      }
    };
    initialize();
    return () => { active = false; };
  }, [isSupported, token, readRegistration]);

  const changeRegistration = async (enabled, replace = false) => {
    const current = captureCompletion();
    if (!isSupported || !token) throw new Error('Sign in on a browser that supports push notifications.');
    setIsLoading(true);
    setError(null);
    try {
      if (enabled) {
        if (permission !== 'granted') await pushService.requestPermission();
        if (!current()) return false;
        setPermission(pushService.getPermissionStatus());
        await pushService.getRegistrations(token);
        if (!current()) return false;
        const vapidKey = await pushService.getVapidPublicKey();
        if (!current()) return false;
        if (replace) setRegistration(status => ({ ...status, isSubscribed: false }));
        const subscription = await pushService.subscribe(vapidKey, { replace, isCurrent: current });
        if (!current()) return false;
        await pushService.registerWithBackend(subscription, token);
        if (current()) setRegistration({ isSubscribed: true, hasBrowserSubscription: true });
      } else {
        const subscription = await pushService.getBrowserSubscription();
        if (!current()) return false;
        await pushService.unregisterFromBackend(subscription, token);
        if (current()) setRegistration({ isSubscribed: false, hasBrowserSubscription: Boolean(subscription) });
      }
      return current();
    } catch (err) {
      if (current()) {
        setPermission(pushService.getPermissionStatus());
        setError(err.message);
      }
      throw err;
    } finally {
      if (current()) setIsLoading(false);
    }
  };

  const checkStatus = async () => {
    const current = captureCompletion();
    try {
      const status = await readRegistration();
      if (current()) {
        setRegistration(status);
        setPermission(pushService.getPermissionStatus());
        setError(null);
      }
    } catch (err) {
      if (current()) setError(err.message);
    }
  };

  return {
    isSupported, isInitializing, ...registration, permission, isLoading, error,
    enableNotifications: () => changeRegistration(true),
    reconnectNotifications: () => changeRegistration(true, true),
    disableNotifications: () => changeRegistration(false),
    checkStatus
  };
};

export default usePushNotifications;
