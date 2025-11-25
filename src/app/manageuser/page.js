"use client";

import React, { useState, useEffect } from "react";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { ProtectedPage } from "../components/ProtectedPage";

const Modal = ({ isOpen, onClose, children, title }) => {
  if (!isOpen) return null;

  return (
    // Backdrop
    <div className="fixed inset-0 bg-gray-900/20 bg-opacity-70 z-50 flex justify-center items-center backdrop-blur-xs p-4">
      {/* Modal Container */}
      <div className="relative bg-white rounded-none shadow-2xl w-full max-w-lg overflow-hidden transform transition-all duration-300 scale-100">
        {/* Header */}
        <div className="p-6 border-b flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close modal"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              ></path>
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 max-h-[80vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

const UserManagementDashboard = () => {
  const [users, setUsers] = useState([]);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [permissions, setPermissions] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Helper to toggle permissions
  const togglePermission = (p) => {
    setPermissions((prev) =>
      prev.includes(p) ? prev.filter((i) => i !== p) : [...prev, p]
    );
  };

  // Resets the form state
  const resetForm = () => {
    setUsername("");
    setPassword("");
    setPermissions([]);
    setIsLoading(false);
  };

  // Handles the user creation logic (simulated API call)
  async function createUser() {
    if (!username || !password) {
      alert("Please fill in both Username and Password.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/users/create", {
        method: "POST",
        body: JSON.stringify({ username, password, permissions }),
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      console.log("API Response:", data);

      await new Promise((resolve) => setTimeout(resolve, 800));

      // setUsers((prev) => [newUser, ...prev]);

      setIsModalOpen(false);
      resetForm();
    } catch (error) {
      console.error("Failed to create user:", error);
      // Handle error display
    } finally {
      setIsLoading(false);
    }
  }

  async function deleteUser(userId) {
    if (!confirm("Are you sure you want to delete this user?")) return;

    const res = await fetch("/api/users/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });

    if (!res.ok) {
      alert("Failed to delete user.");
      return;
    }

    setUsers((prev) => prev.filter((u) => u._id !== userId));
  }

  function openEdit(user) {
    setEditUser(user);
    setUsername(user.username);
    setPassword(""); // empty unless user changes it
    setPermissions(user.permissions);
    setIsEditModalOpen(true);
  }

  async function saveEditChanges() {
    const res = await fetch("/api/users/update", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: editUser._id,
        username,
        password,
        permissions,
      }),
    });

    if (!res.ok) {
      alert("Failed to update user.");
      return;
    }

    // Update local list
    setUsers((prev) =>
      prev.map((u) =>
        u._id === editUser._id
          ? {
              ...u,
              username,
              permissions,
            }
          : u
      )
    );

    setIsEditModalOpen(false);
    resetForm();
  }

  useEffect(() => {
    async function fetchUsers() {
      setIsLoading(true);
      setError("");
      const res = await fetch("/api/users/list");
      if (!res.ok) {
        setError("Failed to load users");
        setIsLoading(false);
        return;
      }
      const data = await res.json();
      setUsers(data.users || []);
      setIsLoading(false);
    }

    fetchUsers();
  }, []);

  if (isLoading) return <div className="p-6">Loading users...</div>;

  // Custom Render function for the form content to keep Modal cleaner
  const renderUserFormFields = () => (
    <div className="space-y-6">
      {/* User Credentials */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-700">
          User Credentials
        </h3>

        {/* Username Input */}
        <div>
          <label
            htmlFor="modal-username"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Username
          </label>
          <Input
            id="modal-username"
            type="text"
            value={username}
            placeholder="Enter a unique username"
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>

        {/* Password Input */}
        <div>
          <label
            htmlFor="modal-password"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Password
          </label>
          <Input
            id="modal-password"
            type="password"
            value={password}
            placeholder="Enter secure password"
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
      </div>

      {/* Permissions */}
      <div>
        <h3 className="text-lg font-semibold text-gray-700 mb-3">
          Permissions
        </h3>
        <p className="text-sm text-gray-500 mb-4">
          Select the modules this user can access.
        </p>

        <div className="space-y-3 bg-gray-50 p-4 rounded-none border">
          {/* All Stations */}
          <div className="flex items-center w-full space-x-3">
            <Checkbox
              id="all-stations"
              checked={permissions.includes("dashboard")}
              onCheckedChange={() => togglePermission("dashboard")}
            />
            <Label htmlFor="all-stations">All Stations</Label>
            <span className="text-xs text-gray-500 ml-auto">
              (View All Stations Data)
            </span>
          </div>

          {/* CTQ Stations */}
          <div className="flex items-center w-full space-x-3">
            <Checkbox
              id="ctq"
              checked={permissions.includes("ctq")}
              onCheckedChange={() => togglePermission("ctq")}
            />
            <Label htmlFor="ctq">CTQ Stations</Label>
            <span className="text-xs text-gray-500 ml-auto">
              (View CTQ Stations Data)
            </span>
          </div>

          {/* Effective Management */}
          <div className="flex items-center w-full space-x-3">
            <Checkbox
              id="management"
              checked={permissions.includes("management")}
              onCheckedChange={() => togglePermission("management")}
            />
            <Label htmlFor="management">Effective Management</Label>
            <span className="text-xs text-gray-500 ml-auto">
              (Effective Management)
            </span>
          </div>

          {/* Dashboard Management */}
          <div className="flex items-center w-full space-x-3">
            <Checkbox
              id="dashboard-management"
              checked={permissions.includes("dashboard-management")}
              onCheckedChange={() => togglePermission("dashboard-management")}
            />
            <Label htmlFor="dashboard-management">Dashboard Management</Label>
            <span className="text-xs text-gray-500 ml-auto">
              (Dashboard Management)
            </span>
          </div>

          {/* Daily Entry */}
          <div className="flex items-center w-full space-x-3">
            <Checkbox
              id="daily-entry"
              checked={permissions.includes("daily-entry")}
              onCheckedChange={() => togglePermission("daily-entry")}
            />
            <Label htmlFor="daily-entry">Daily Entry</Label>
            <span className="text-xs text-gray-500 ml-auto">(Daily Entry)</span>
          </div>
        </div>
      </div>
    </div>
  );

  // --- MAIN DASHBOARD RENDER ---
  return (
    <>
      <ProtectedPage>
        <div className="flex flex-col items-center min-h-screen bg-gray-100 p-4 sm:p-8">
          <Card>
            {/* Dashboard Header & CTA */}
            <CardHeader className="flex justify-between items-center mb-8 border-b pb-4">
              <CardTitle className="text-3xl font-extrabold text-gray-800">
                👤 User Management Dashboard
              </CardTitle>

              {/* Button to open the modal */}
              <Button
                onClick={() => {
                  setIsModalOpen(true);
                  resetForm();
                }}
                className=" bg-indigo-600 hover:bg-indigo-700"
              >
                <svg
                  className="w-5 h-5 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-3-4a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                  ></path>
                </svg>
                Create New User
              </Button>
            </CardHeader>

            <CardContent>
              {/* User List Table */}
              <CardDescription className="text-2xl font-semibold text-gray-700 mb-4">
                Existing Accounts ({users.length})
              </CardDescription>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Username</TableHead>
                    <TableHead>User ID</TableHead>
                    <TableHead>Permissions</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {users.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="text-center py-4 text-gray-500"
                      >
                        No users found. Click "Create New User" to add one.
                      </TableCell>
                    </TableRow>
                  ) : (
                    users.map((user) => (
                      <TableRow
                        key={user._id}
                        className="hover:bg-indigo-50 transition duration-100"
                      >
                        {/* Username */}
                        <TableCell className="px-6 py-4 text-sm font-medium text-gray-900">
                          {user.username}
                        </TableCell>

                        {/* User ID */}
                        <TableCell className="px-6 py-4 text-xs text-gray-500 hidden sm:table-cell">
                          {user._id}
                        </TableCell>

                        {/* Permissions */}
                        <TableCell className="px-6 py-4 text-sm text-gray-700">
                          {user.permissions?.length > 0 ? (
                            user.permissions.map((p) => (
                              <Badge
                                key={p}
                                variant="secondary"
                                className="bg-blue-500 text-white dark:bg-blue-600 mx-1"
                              >
                                {p.replace("-", " ")}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-xs text-red-500">
                              No Access
                            </span>
                          )}
                        </TableCell>

                        {/* Actions */}
                        <TableCell className="px-6 py-4 text-sm font-medium text-right">
                          {user.username === "admin" ? (
                            "Default"
                          ) : (
                            <>
                              <Button
                                variant="link"
                                className="text-indigo-600 hover:text-indigo-900 mr-3"
                                onClick={() => openEdit(user)}
                              >
                                Edit
                              </Button>

                              <Button
                                variant="link"
                                className="text-red-600 hover:text-red-900"
                                onClick={() => deleteUser(user._id)}
                              >
                                Delete
                              </Button>
                            </>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* The Modal for User Creation */}
          <Modal
            isOpen={isModalOpen}
            onClose={() => {
              setIsModalOpen(false);
              resetForm();
            }}
            title="Create New User Account"
          >
            {renderUserFormFields()}
          </Modal>
        </div>
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="max-w-xl">
            <DialogHeader>
              <DialogTitle>Create New User Account</DialogTitle>
              <DialogDescription>Create New User</DialogDescription>
            </DialogHeader>

            {renderUserFormFields()}

            <DialogFooter>
              <Button
                onClick={() => {
                  setIsModalOpen(false);
                  resetForm();
                }}
              >
                Cancel
              </Button>

              <Button
                onClick={createUser}
                className=" bg-indigo-600 hover:bg-indigo-700"
              >
                Create User
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
          <DialogContent className="max-w-xl">
            <DialogHeader>
              <DialogTitle>Edit User</DialogTitle>
              <DialogDescription>Update User.</DialogDescription>
            </DialogHeader>

            {renderUserFormFields()}

            <DialogFooter>
              <Button
                onClick={() => {
                  setIsEditModalOpen(false);
                  resetForm();
                }}
              >
                Cancel
              </Button>

              <Button
                onClick={saveEditChanges}
                className=" bg-green-600 hover:bg-green-700"
              >
                Save Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </ProtectedPage>
    </>
  );
};

export default UserManagementDashboard;
