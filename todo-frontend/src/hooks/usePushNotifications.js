import { useContext, useState, useEffect, useCallback } from 'react';
import AuthContext from '../context/AuthContext';
import useCompletionGuard from './useCompletionGuard';
import pushService from '../services/pushService';

const usePushNotifications = () => {
  const { token } = useContext(AuthContext);
  const captureCompletion = useCompletionGuard();
  const isSupported = pushService.isSupported;
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [permission, setPermission] = useState('default');
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [error, setError] = useState(null);

  const readRegistration = useCallback(async () => {
    const subscription = await pushService.getBrowserSubscription();
    return pushService.isRegistered(subscription, token);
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
        const registered = await readRegistration();
        if (active) setIsSubscribed(registered);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setIsInitializing(false);
      }
    };
    initialize();
    return () => { active = false; };
  }, [isSupported, token, readRegistration]);

  const changeRegistration = async (enabled) => {
    const current = captureCompletion();
    if (!isSupported || !token) throw new Error('Sign in on a browser that supports push notifications.');
    setIsLoading(true);
    setError(null);
    try {
      if (enabled) {
        if (permission !== 'granted') await pushService.requestPermission();
        if (!current()) return;
        setPermission(pushService.getPermissionStatus());
        const vapidKey = await pushService.getVapidPublicKey();
        if (!current()) return;
        const subscription = await pushService.subscribe(vapidKey);
        if (!current()) return;
        await pushService.registerWithBackend(subscription, token);
      } else {
        const subscription = await pushService.getBrowserSubscription();
        if (!current()) return;
        await pushService.unregisterFromBackend(subscription, token);
      }
      if (current()) setIsSubscribed(enabled);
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
      const registered = await readRegistration();
      if (current()) {
        setIsSubscribed(registered);
        setPermission(pushService.getPermissionStatus());
      }
    } catch (err) {
      if (current()) setError(err.message);
    }
  };

  return {
    isSupported, isInitializing, isSubscribed, permission, isLoading, error,
    enableNotifications: () => changeRegistration(true),
    disableNotifications: () => changeRegistration(false),
    checkStatus
  };
};

export default usePushNotifications;
