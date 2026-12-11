/* eslint-disable */
// @ts-nocheck
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from 'react-router-dom';
import AdminPanel from "../components/AdminPanel";

// LocalStorage mock
beforeAll(() => {
  Object.defineProperty(window, "localStorage", {
    value: {
      getItem: jest.fn(() => "test-token"),
      setItem: jest.fn(),
      removeItem: jest.fn(),
      clear: jest.fn(),
    },
    writable: true,
  });
  // Mock window.innerWidth for consistent pageSize
  Object.defineProperty(window, "innerWidth", {
    value: 1024,
    writable: true,
  });
});

describe('unit', () => {
  describe("AdminPanel", () => {
    beforeEach(() => {
      jest.clearAllMocks();
      global.fetch = jest.fn();
    });

    afterAll(() => {
      jest.restoreAllMocks();
    });

it("renders and shows no users pending approval", async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      });

render(
  <MemoryRouter>
    <AdminPanel />
  </MemoryRouter>
);
      expect(screen.getByText(/Admin Panel/i)).toBeInTheDocument();
      expect(fetch).toHaveBeenCalled();
      expect(await screen.findByText(/No active users/i)).toBeInTheDocument();

      // Now test for pending users view as well:
      fireEvent.change(screen.getByLabelText(/View:/i), {
        target: { value: "PENDING" }
      });
      expect(await screen.findByText(/No users pending approval/i)).toBeInTheDocument();
    });

it("renders a list of pending users with approve buttons", async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => [
          { id: 98, username: "activeuser", status: "ACTIVE" },
          { id: 99, username: "pendinguser", status: "PENDING" }
        ],
      });

      render(
        <MemoryRouter>
          <AdminPanel />
        </MemoryRouter>
      );
      // Switch to pending users tab using dropdown
      fireEvent.change(screen.getByLabelText(/View:/i), {
        target: { value: "PENDING" }
      });
      expect(await screen.findByText(/pendinguser/i)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Approve", exact: true })).toBeInTheDocument();
    });

it("shows loading while fetching", async () => {
      let resolve;
      fetch.mockReturnValue(
        new Promise((res) => {
          resolve = res;
        })
      );
      render(
        <MemoryRouter>
          <AdminPanel />
        </MemoryRouter>
      );
      expect(screen.getByText(/Loading.../i)).toBeInTheDocument();
      resolve({ ok: true, json: async () => [] });
      await waitFor(() =>
        expect(screen.queryByText(/Loading.../i)).not.toBeInTheDocument()
      );
    });

    it("keeps a pending user actionable when approval fails", async () => {
      fetch
        .mockResolvedValueOnce({ ok: true, json: async () => [
          { id: 42, username: "pending-member", status: " PENDING " }
        ] })
        .mockResolvedValueOnce({ ok: false })
        .mockResolvedValueOnce({ ok: true, json: async () => [
          { id: 42, username: "pending-member", status: "PENDING" }
        ] });
      render(<MemoryRouter><AdminPanel /></MemoryRouter>);

      fireEvent.click(await screen.findByRole("button", { name: "Approve" }));

      expect(await screen.findByRole("alert")).toHaveTextContent("Failed to approve user");
      expect(screen.getByText("pending-member")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Approve" })).toBeEnabled();
      expect(fetch.mock.calls[1][0]).toMatch(/\/api\/admin\/approve-user\/42$/);
      expect(fetch.mock.calls[1][1]).toMatchObject({ method: "POST" });

      fireEvent.click(screen.getByRole("button", { name: "Refresh users" }));
      expect(await screen.findByRole("button", { name: "Approve" })).toBeEnabled();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("refreshes after a failed load and paginates the active users", async () => {
      const users = Array.from({ length: 6 }, (_, index) => ({
        id: index + 1, username: `member-${index + 1}`, status: "ACTIVE"
      }));
      fetch
        .mockResolvedValueOnce({ ok: false })
        .mockResolvedValueOnce({ ok: true, json: async () => [
          ...users, { id: 100, username: "admin", status: "ACTIVE" }
        ] });
      render(<MemoryRouter><AdminPanel /></MemoryRouter>);

      expect(await screen.findByRole("alert")).toHaveTextContent("Failed to fetch users");
      fireEvent.click(screen.getByRole("button", { name: "Refresh users" }));

      expect(await screen.findByText("Page 1 of 2")).toBeInTheDocument();
      expect(screen.getByText("member-6")).toBeInTheDocument();
      expect(screen.queryByText("admin", { exact: true })).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Prev" })).toBeDisabled();
      fireEvent.click(screen.getByRole("button", { name: "Next" }));
      expect(screen.getByText("Page 2 of 2")).toBeInTheDocument();
      expect(screen.getByText("member-1")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
      fireEvent.click(screen.getByRole("button", { name: "Prev" }));
      expect(screen.getByText("member-6")).toBeInTheDocument();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("approves user and removes from list", async () => {
      // Initial fetch: only pending user (no active, so auto-switches to PENDING)
      fetch
        .mockResolvedValueOnce({
          ok: true,
          json: async () => [{ id: 42, username: "approve_me", status: "PENDING" }],
        });

      // Approve POST mock
      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      });

      render(
        <MemoryRouter>
          <AdminPanel />
        </MemoryRouter>
      );
      // Wait for auto-switch to PENDING view if needed, then ensure "approve_me" is visible
      expect(await screen.findByText(/approve_me/i)).toBeInTheDocument();

      const approveBtn = screen.getByRole('button', { name: /Approve/i });
      fireEvent.click(approveBtn);

      // Wait for the list to update and show empty state
      expect(await screen.findByText(/No users pending approval/i)).toBeInTheDocument();
      expect(screen.queryByText(/approve_me/i)).not.toBeInTheDocument();
    });
  });
});
