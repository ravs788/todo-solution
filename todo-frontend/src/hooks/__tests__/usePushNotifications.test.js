import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

// Mock the singleton pushService
jest.mock("../../services/pushService", () => ({
  __esModule: true,
  default: {
    isSupported: true,
    init: jest.fn(),
    isRegistered: jest.fn(),
    getRegistrations: jest.fn(),
    getBrowserSubscription: jest.fn(),
    getPermissionStatus: jest.fn(),
    requestPermission: jest.fn(),
    getVapidPublicKey: jest.fn(),
    subscribe: jest.fn(),
    registerWithBackend: jest.fn(),
    unregisterFromBackend: jest.fn(),
    unsubscribe: jest.fn(),
    getSubscription: jest.fn()
  }
}));

const AuthContext = require("../../context/AuthContext").default;
const usePushNotifications = require("../usePushNotifications").default;

const pushService = require("../../services/pushService").default;

// Test harness component that exposes hook state and actions via UI
function Harness() {
  const {
    isSupported,
    isSubscribed,
    permission,
    isLoading,
    error,
    enableNotifications,
    reconnectNotifications,
    disableNotifications,
    checkStatus
  } = usePushNotifications();

  return (
    <div>
      <div data-testid="supported">{String(isSupported)}</div>
      <div data-testid="subscribed">{String(isSubscribed)}</div>
      <div data-testid="permission">{permission}</div>
      <div data-testid="loading">{String(isLoading)}</div>
      <div data-testid="error">{error || ""}</div>
      <button onClick={() => { Promise.resolve(enableNotifications()).catch(() => {}); }}>enable</button>
      <button onClick={() => { Promise.resolve(reconnectNotifications()).catch(() => {}); }}>reconnect</button>
      <button onClick={() => { Promise.resolve(disableNotifications()).catch(() => {}); }}>disable</button>
      <button onClick={checkStatus}>check</button>
    </div>
  );
}

const token = "test-session";
const browserSubscription = { endpoint: "browser-endpoint" };
const renderHarness = () => render(
  <AuthContext.Provider value={{ token }}><Harness /></AuthContext.Provider>
);

describe("usePushNotifications", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // default supported
    pushService.isSupported = true;
    pushService.getBrowserSubscription.mockResolvedValue(browserSubscription);
    pushService.isRegistered.mockResolvedValue(false);
    pushService.getRegistrations.mockResolvedValue([]);
    localStorage.setItem('jwtToken', token);
  });

  afterEach(() => localStorage.removeItem("jwtToken"));

  test("initializes: unsupported environment sets isSupported=false and skips init", async () => {
    pushService.isSupported = false;

    renderHarness();

    expect(screen.getByTestId("supported").textContent).toBe("false");
    // error should be empty, no loading
    expect(screen.getByTestId("error").textContent).toBe("");
    expect(screen.getByTestId("loading").textContent).toBe("false");
    // pushService.init should not be called when unsupported
    expect(pushService.init).not.toHaveBeenCalled();
  });

  test("initializes: supported environment calls init, sets subscription and permission", async () => {
    pushService.init.mockResolvedValue(true);
    pushService.getPermissionStatus.mockReturnValue("default");

    renderHarness();

    await waitFor(() => {
      expect(pushService.init).toHaveBeenCalled();
    });

    expect(screen.getByTestId("supported").textContent).toBe("true");
    expect(screen.getByTestId("subscribed").textContent).toBe("false");
    expect(pushService.isRegistered).toHaveBeenCalledWith(browserSubscription, token);
    expect(screen.getByTestId("permission").textContent).toBe("default");
    expect(screen.getByTestId("error").textContent).toBe("");
  });

  test("enableNotifications: requests permission, subscribes and registers backend", async () => {
    pushService.init.mockResolvedValue(true);
    pushService.getPermissionStatus.mockReturnValue("default");
    pushService.requestPermission.mockImplementation(async () => {
      pushService.getPermissionStatus.mockReturnValue("granted");
      return "granted";
    });
    pushService.getVapidPublicKey.mockResolvedValue("VAPID_KEY");
    pushService.subscribe.mockResolvedValue({ endpoint: "ep" });
    pushService.registerWithBackend.mockResolvedValue({ ok: true });

    renderHarness();

    // wait for init
    await waitFor(() => expect(pushService.init).toHaveBeenCalled());

    // click enable
    fireEvent.click(screen.getByText("enable"));

    // isLoading should become true then false, and subscribed true
    await waitFor(() => {
      expect(screen.getByTestId("loading").textContent).toBe("false");
      expect(screen.getByTestId("subscribed").textContent).toBe("true");
      expect(screen.getByTestId("permission").textContent).toBe("granted");
    });

    expect(pushService.requestPermission).toHaveBeenCalled();
    expect(pushService.getVapidPublicKey).toHaveBeenCalled();
    expect(pushService.subscribe).toHaveBeenCalled();
    expect(pushService.registerWithBackend).toHaveBeenCalledWith({ endpoint: "ep" }, token);
  });

  test("enableNotifications: propagates error and sets error state", async () => {
    pushService.init.mockResolvedValue(true);
    pushService.getPermissionStatus.mockReturnValue("default");
    pushService.requestPermission.mockRejectedValue(new Error("deny"));

    renderHarness();
    await waitFor(() => expect(pushService.init).toHaveBeenCalled());

    fireEvent.click(screen.getByText("enable"));

    await waitFor(() => {
      expect(screen.getByTestId("loading").textContent).toBe("false");
      expect(screen.getByTestId("error").textContent).toBe("deny");
    });
  });

  test("disableNotifications: disables the account registration and preserves the browser subscription, then sets subscribed=false", async () => {
    pushService.init.mockResolvedValue(true);
    pushService.isRegistered.mockResolvedValue(true);
    pushService.getPermissionStatus.mockReturnValue("granted");
    pushService.unregisterFromBackend.mockResolvedValue(undefined);
    pushService.unsubscribe.mockResolvedValue(true);

    renderHarness();
    await waitFor(() => expect(pushService.init).toHaveBeenCalled());

    fireEvent.click(screen.getByText("disable"));

    await waitFor(() => {
      expect(pushService.unregisterFromBackend).toHaveBeenCalledWith(browserSubscription, token);
      expect(pushService.unsubscribe).not.toHaveBeenCalled();
      expect(screen.getByTestId("subscribed").textContent).toBe("false");
    });
  });

  test("checkStatus: reads subscription and permission from service", async () => {
    pushService.init.mockResolvedValue(true);
    pushService.getPermissionStatus.mockReturnValue("default");

    renderHarness();
    await waitFor(() => expect(pushService.init).toHaveBeenCalled());

    pushService.isRegistered.mockResolvedValue(true);
    pushService.getPermissionStatus.mockReturnValue("granted");

    fireEvent.click(screen.getByText("check"));

    await waitFor(() => {
      expect(screen.getByTestId("subscribed").textContent).toBe("true");
      expect(screen.getByTestId("permission").textContent).toBe("granted");
    });
  });

  test("reconnect asks the browser to replace its subscription and registers the replacement", async () => {
    pushService.init.mockResolvedValue(true);
    pushService.getPermissionStatus.mockReturnValue("granted");
    pushService.getVapidPublicKey.mockResolvedValue("current-key");
    const replacement = { endpoint: "new-endpoint" };
    pushService.subscribe.mockResolvedValue(replacement);
    pushService.registerWithBackend.mockResolvedValue({});

    renderHarness();
    await waitFor(() => expect(pushService.isRegistered).toHaveBeenCalled());
    fireEvent.click(screen.getByText("reconnect"));

    await waitFor(() => expect(pushService.registerWithBackend).toHaveBeenCalledWith(replacement, token));
    expect(pushService.subscribe).toHaveBeenCalledWith("current-key", expect.objectContaining({ replace: true }));
  });

  test("reconnect with an expired session leaves the browser subscription alone", async () => {
    pushService.init.mockResolvedValue(true);
    pushService.getPermissionStatus.mockReturnValue("granted");
    pushService.getRegistrations.mockRejectedValue(new Error("Sign in again to manage push notifications."));

    renderHarness();
    await waitFor(() => expect(pushService.isRegistered).toHaveBeenCalled());
    fireEvent.click(screen.getByText("reconnect"));

    await screen.findByText("Sign in again to manage push notifications.");
    expect(pushService.subscribe).not.toHaveBeenCalled();
    expect(pushService.registerWithBackend).not.toHaveBeenCalled();
  });
});
