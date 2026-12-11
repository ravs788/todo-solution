/**
 * Tests for pushService (frontend PushNotificationService singleton)
 * Covers: init, requestPermission, subscribe/unsubscribe, register/unregister backend,
 * utility urlB64ToUint8Array, and error paths.
 *
 * Note: We avoid jest.isolateModulesAsync (not available in this setup).
 * We use jest.resetModules() in beforeEach and require() the singleton after
 * stubbing the environment for each test to ensure a fresh instance.
 */

describe("pushService - feature support and init()", () => {
  const origNotification = global.Notification;
  const origFetch = global.fetch;
  const origApiBase = process.env.REACT_APP_API_BASE_URL;

  beforeEach(() => {
    process.env.REACT_APP_API_BASE_URL = "";
    localStorage.clear();
    jest.resetModules();
    // Silence logs in test output
    jest.spyOn(console, "warn").mockImplementation(() => {});
    jest.spyOn(console, "error").mockImplementation(() => {});
    // Default Notification mock with mutable permission
    global.Notification = {
      permission: "default",
      requestPermission: jest.fn().mockResolvedValue("granted")
    };
    // Default fetch mock
    global.fetch = jest.fn();
  });

  afterEach(() => {
    if (origApiBase === undefined) delete process.env.REACT_APP_API_BASE_URL; else process.env.REACT_APP_API_BASE_URL = origApiBase;
    jest.restoreAllMocks();
    delete navigator.serviceWorker;
    delete window.PushManager;
    global.Notification = origNotification;
    global.fetch = origFetch;
  });

  function makeSupportedEnv() {
    // Minimal stubs to pass checkSupport()
    global.window.PushManager = function PushManager() {};
    // Service worker registration and push manager stubs
    const pushManager = {
      getSubscription: jest.fn().mockResolvedValue(null),
      subscribe: jest.fn().mockResolvedValue({
        endpoint: "https://example.com/ep",
        toJSON: () => ({ endpoint: "https://example.com/ep", keys: { p256dh: "k", auth: "a" } })
      })
    };
    const registration = {
      pushManager
    };
    const readyPromise = Promise.resolve(registration);
    global.navigator.serviceWorker = {
      register: jest.fn().mockResolvedValue(registration),
      ready: readyPromise
    };
    return { registration, pushManager };
  }

  test("isSupported=false when PushManager missing; init returns false and warns", async () => {
    // No PushManager -> unsupported
    delete global.window.PushManager;
    global.navigator.serviceWorker = undefined;

    const pushService = require("../../services/pushService").default;
    expect(pushService.isSupported).toBe(false);
    const ok = await pushService.init();
    expect(ok).toBe(false);
    expect(console.warn).toHaveBeenCalled();
  });

  test("init() succeeds, registers service worker and finds no existing subscription", async () => {
    const { registration, pushManager } = makeSupportedEnv();

    const pushService = require("../../services/pushService").default;
    expect(pushService.isSupported).toBe(true);
    const ok = await pushService.init();
    expect(ok).toBe(true);
    // registration set and getSubscription called
    expect(global.navigator.serviceWorker.register).toHaveBeenCalledWith("/sw.js", { scope: "/" });
    // pushManager getSubscription invoked
    expect(pushManager.getSubscription).toHaveBeenCalled();
    // internal registration stored
    expect(pushService.registration).toBe(registration);
  });

  test("requestPermission resolves on granted, throws on denied", async () => {
    makeSupportedEnv();
    const pushService = require("../../services/pushService").default;
    // granted path
    global.Notification.requestPermission.mockResolvedValueOnce("granted");
    await expect(pushService.requestPermission()).resolves.toBe("granted");
    // denied path
    global.Notification.requestPermission.mockResolvedValueOnce("denied");
    await expect(pushService.requestPermission()).rejects.toThrow("Notification permission denied");
  });

  test("subscribe throws if registration not initialized; then succeeds after init", async () => {
    const { pushManager } = makeSupportedEnv();
    const pushService = require("../../services/pushService").default;

    // subscribe before init
    await expect(pushService.subscribe("B64KEY")).rejects.toThrow("Service worker not initialized");

    // init and then subscribe
    await pushService.init();
    const sub = await pushService.subscribe("B64KEY");
    expect(sub).toBeDefined();
    expect(pushManager.subscribe).toHaveBeenCalledWith(
      expect.objectContaining({ userVisibleOnly: true, applicationServerKey: expect.any(Uint8Array) })
    );
    // subscription stored
    expect(pushService.subscription).toBe(sub);
  });

  test("unsubscribe returns true when no subscription, then unsubscribes when present", async () => {
    makeSupportedEnv();
    const pushService = require("../../services/pushService").default;
    await pushService.init();
    // no subscription yet -> true
    expect(await pushService.unsubscribe()).toBe(true);

    // set a fake subscription and ensure unsubscribe called
    const fakeSub = {
      unsubscribe: jest.fn().mockResolvedValue(true),
      toJSON: () => ({ endpoint: "https://x" }),
      endpoint: "https://x"
    };
    pushService.subscription = fakeSub;
    const res = await pushService.unsubscribe();
    expect(res).toBe(true);
    expect(fakeSub.unsubscribe).toHaveBeenCalled();
    expect(pushService.subscription).toBe(null);
  });

  test("registerWithBackend posts subscription JSON; throws on non-ok", async () => {
    makeSupportedEnv();
    const pushService = require("../../services/pushService").default;
    await pushService.init();
    // Set a subscription
    const sub = {
      endpoint: "https://ok",
      toJSON: () => ({ endpoint: "https://ok", keys: { p256dh: "p", auth: "a" } })
    };
    pushService.subscription = sub;

    // ok response
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ status: "ok" })
    });
    const ok = await pushService.registerWithBackend();
    expect(ok).toEqual({ status: "ok" });
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/push/subscribe",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({ "Content-Type": "application/json" })
      })
    );

    // non-ok error with json body
    global.fetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: "bad" })
    });
    await expect(pushService.registerWithBackend()).rejects.toThrow("bad");
  });

  test("unregisterFromBackend posts endpoint; rejects non-ok without claiming success", async () => {
    makeSupportedEnv();
    const pushService = require("../../services/pushService").default;
    await pushService.init();
    const sub = { endpoint: "https://gone", toJSON: () => ({ endpoint: "https://gone" }) };
    pushService.subscription = sub;

    global.fetch.mockResolvedValueOnce({ ok: true, json: async () => ({}) });
    await expect(pushService.unregisterFromBackend()).resolves.toBeUndefined();
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/push/unsubscribe",
      expect.objectContaining({ method: "POST" })
    );

    // A failed server removal must remain a visible failure.
    global.fetch.mockResolvedValueOnce({ ok: false, json: async () => ({ error: "nope" }) });
    await expect(pushService.unregisterFromBackend()).rejects.toThrow("nope");
  });

  test("uses the configured host, owner authorization and current public identity", async () => {
    process.env.REACT_APP_API_BASE_URL = "https://api.example.test/";
    localStorage.setItem('jwtToken', 'owner-token');
    const service = require('../../services/pushService').default;
    global.fetch.mockResolvedValueOnce({ ok: true, json: async () => ({ publicKey: 'current-host-key' }) });
    expect(await service.getVapidPublicKey()).toBe('current-host-key');
    expect(global.fetch).toHaveBeenLastCalledWith('https://api.example.test/api/push/public-key', { cache: 'no-store' });
    service.subscription = { toJSON: () => ({ endpoint: 'https://push.example.test/owned' }) };
    global.fetch.mockResolvedValueOnce({ ok: true, json: async () => ({}) });
    await service.registerWithBackend();
    expect(global.fetch).toHaveBeenLastCalledWith('https://api.example.test/api/push/subscribe', expect.objectContaining({ headers: expect.objectContaining({ Authorization: 'Bearer owner-token' }) }));
  });

  test("recreates a browser subscription when the current host key changes", async () => {
    const { pushManager } = makeSupportedEnv();
    const service = require('../../services/pushService').default;
    await service.init();
    const previous = { options: { applicationServerKey: new Uint8Array([1, 2, 3]).buffer }, unsubscribe: jest.fn().mockResolvedValue(true) };
    pushManager.getSubscription.mockResolvedValue(previous);
    await service.subscribe('BAUG');
    expect(previous.unsubscribe).toHaveBeenCalledTimes(1);
    expect(pushManager.subscribe).toHaveBeenCalledWith(expect.objectContaining({ applicationServerKey: new Uint8Array([4, 5, 6]) }));
  });

  test("failed browser removal retains the subscription and rejects", async () => {
    const service = require('../../services/pushService').default;
    const previous = { unsubscribe: jest.fn().mockResolvedValue(false) };
    service.subscription = previous;
    await expect(service.unsubscribe()).rejects.toThrow('could not be removed');
    expect(service.subscription).toBe(previous);
  });

  test("account registration is inactive after key rotation, even when the endpoint is still stored", async () => {
    const service = require('../../services/pushService').default;
    const subscription = { endpoint: 'https://example.com/old', options: { applicationServerKey: new Uint8Array([1, 2, 3]).buffer } };
    global.fetch.mockResolvedValueOnce({ ok: true, json: async () => [{ endpoint: subscription.endpoint }] })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ publicKey: 'BAUG' }) });

    await expect(service.isRegistered(subscription, 'owner-token')).resolves.toBe(false);
  });

  test("an expired browser subscription is inactive even if its stored registration still exists", async () => {
    const service = require('../../services/pushService').default;
    const expired = { endpoint: 'https://example.com/old', expirationTime: Date.now() - 1 };
    await expect(service.isRegistered(expired, 'owner-token')).resolves.toBe(false);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test("a 401 while checking owner registrations asks the user to sign in again", async () => {
    const service = require('../../services/pushService').default;
    global.fetch.mockResolvedValueOnce({ ok: false, status: 401 });
    await expect(service.getRegistrations('expired-token')).rejects.toThrow('Sign in again');
  });

  test("reconnect replaces an existing subscription even when its server key matches", async () => {
    const { pushManager } = makeSupportedEnv();
    const service = require('../../services/pushService').default;
    await service.init();
    const previous = { options: { applicationServerKey: new Uint8Array([4, 5, 6]).buffer }, unsubscribe: jest.fn().mockResolvedValue(true) };
    pushManager.getSubscription.mockResolvedValue(previous);

    await expect(service.subscribe('BAUG')).resolves.toBe(previous);
    expect(previous.unsubscribe).not.toHaveBeenCalled();
    expect(pushManager.subscribe).not.toHaveBeenCalled();
    await service.subscribe('BAUG', { replace: true });
    expect(previous.unsubscribe).toHaveBeenCalledTimes(1);
    expect(pushManager.subscribe).toHaveBeenCalledTimes(1);
  });

  test("a session change before a pending browser lookup completes prevents replacing the subscription", async () => {
    const { pushManager } = makeSupportedEnv();
    const service = require('../../services/pushService').default;
    await service.init();
    let finishLookup;
    pushManager.getSubscription.mockReturnValue(new Promise(resolve => { finishLookup = resolve; }));
    const isCurrent = jest.fn().mockReturnValue(true);
    const operation = service.subscribe('BAUG', { replace: true, isCurrent });
    isCurrent.mockReturnValue(false);
    const unsubscribe = jest.fn();
    finishLookup({ unsubscribe });

    await expect(operation).resolves.toBeNull();
    expect(unsubscribe).not.toHaveBeenCalled();
    expect(pushManager.subscribe).not.toHaveBeenCalled();
  });

  test("urlB64ToUint8Array converts base64url -> Uint8Array", async () => {
    makeSupportedEnv();
    const pushService = require("../../services/pushService").default;
    const base64url = "SGVsbG8td29ybGQ_"; // "Hello-world?" in base64url
    const arr = pushService.urlB64ToUint8Array(base64url);
    expect(arr).toBeInstanceOf(Uint8Array);
    expect(arr.length).toBeGreaterThan(0);
  });
});
