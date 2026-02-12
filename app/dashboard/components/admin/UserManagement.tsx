"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useToast } from "@/components/ui/use-toast"
import { User as UserIcon, UserPlus, Pencil, Trash2, Search, Check, X, AlertCircle, Ban, CheckCircle, ShieldCheck } from "lucide-react"
import UserImportExport from "./UserImportExport"

// User type definition
type User = {
  id: string
  name: string | null
  email: string | null
  role: string | null
  image: string | null
  emailVerified: Date | null
  suspended: boolean | null
  verified: boolean | null
}

export default function UserManagement() {
  const { toast } = useToast()
  const [users, setUsers] = useState<User[]>([])
  const [filteredUsers, setFilteredUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [userToDelete, setUserToDelete] = useState<User | null>(null)

  // Form states
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState("user")
  const [emailError, setEmailError] = useState("")

  // Mock users for development
  const mockUsers: User[] = []

  // Fetch users
  const fetchUsers = async () => {
    try {
      setLoading(true)

      const response = await fetch("/api/users")
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || `HTTP error! Status: ${response.status}`)
      }
      const data = await response.json()
      setUsers(data)
      setFilteredUsers(data)
    } catch (error) {
      console.error("Error loading users:", error)
      toast({
        variant: "destructive",
        title: "Error loading users",
        description: error instanceof Error
          ? error.message
          : "There was an error loading the user list. Please check the database connection.",
      })
      // Use empty array if API fails
      setUsers([])
      setFilteredUsers([])
    } finally {
      setLoading(false)
    }
  }

  // Load users on component mount
  useEffect(() => {
    fetchUsers()
  }, [])

  // Filter users based on search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredUsers(users)
      return
    }

    const query = searchQuery.toLowerCase()
    const filtered = users.filter(user =>
      (user.name?.toLowerCase() || '').includes(query) ||
      (user.email?.toLowerCase() || '').includes(query)
    )
    setFilteredUsers(filtered)
  }, [searchQuery, users])

  // Handle create user
  const handleCreateUser = async () => {
    try {
      setEmailError("")
      
      if (!name || !email || !password) {
        toast({
          variant: "destructive",
          title: "Missing fields",
          description: "Please fill in all required fields.",
        })
        return
      }

      // Make the actual API call to create the user
      const response = await fetch("/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        // Handle duplicate email error specifically
        if (errorData.error?.toLowerCase().includes("email already exists")) {
          setEmailError("This email is already registered. Please use a different email.")
          return
        }
        throw new Error(errorData.error || "Failed to create user")
      }

      const newUser = await response.json()

      // Update local state with the new user from the API
      setUsers(prev => [...prev, newUser])
      setFilteredUsers(prev => [...prev, newUser])

      // Reset form and close dialog
      resetForm()
      setIsCreateDialogOpen(false)

      toast({
        title: "User created",
        description: `${name} has been added successfully.`,
      })
    } catch (error: any) {
      console.error("Error creating user:", error)
      toast({
        variant: "destructive",
        title: "Error creating user",
        description: error.message || "There was an error creating the user.",
      })
    }
  }

  // Handle edit user
  const handleEditUser = async () => {
    if (!editingUser) return

    try {
      setEmailError("")
      
      const updateData: any = {}
      if (name) updateData.name = name
      if (email) updateData.email = email
      if (password) updateData.password = password
      if (role) updateData.role = role

      // Make the actual API call to update the user
      const response = await fetch(`/api/users/${editingUser.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updateData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        // Handle duplicate email error specifically
        if (errorData.error?.toLowerCase().includes("email") && 
            (errorData.error?.toLowerCase().includes("already") || errorData.error?.toLowerCase().includes("taken"))) {
          setEmailError("This email is already taken by another user.")
          return
        }
        throw new Error(errorData.error || "Failed to update user")
      }

      const updatedUser = await response.json()

      // Update local state with the updated user from the API
      setUsers(prev => prev.map(user =>
        user.id === editingUser.id ? updatedUser : user
      ))

      setFilteredUsers(prev => prev.map(user =>
        user.id === editingUser.id ? updatedUser : user
      ))

      // Reset form and close dialog
      resetForm()
      setIsEditDialogOpen(false)

      toast({
        title: "User updated",
        description: `${name || editingUser.name} has been updated successfully.`,
      })
    } catch (error: any) {
      console.error("Error updating user:", error)
      toast({
        variant: "destructive",
        title: "Error updating user",
        description: error.message || "There was an error updating the user. Please check the server logs for more details.",
      })
    }
  }

  // Handle suspend/unsuspend user
  const handleToggleSuspension = async (user: User) => {
    try {
      const response = await fetch(`/api/users/${user.id}/suspend`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          suspended: !user.suspended,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to update suspension status")
      }

      const updatedUser = await response.json()

      // Update local state
      setUsers(prev => prev.map(u =>
        u.id === user.id ? updatedUser : u
      ))
      setFilteredUsers(prev => prev.map(u =>
        u.id === user.id ? updatedUser : u
      ))

      toast({
        title: updatedUser.suspended ? "User suspended" : "User unsuspended",
        description: `${user.name || user.email} has been ${updatedUser.suspended ? 'suspended' : 'unsuspended'}.`,
      })
    } catch (error: any) {
      console.error("Error toggling suspension:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "There was an error updating the suspension status.",
      })
    }
  }

  // Handle verify/unverify user
  const handleToggleVerification = async (user: User) => {
    try {
      const response = await fetch(`/api/users/${user.id}/verify`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          verified: !user.verified,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to update verification status")
      }

      const updatedUser = await response.json()

      // Update local state
      setUsers(prev => prev.map(u =>
        u.id === user.id ? updatedUser : u
      ))
      setFilteredUsers(prev => prev.map(u =>
        u.id === user.id ? updatedUser : u
      ))

      toast({
        title: updatedUser.verified ? "User verified" : "Verification removed",
        description: `${user.name || user.email} has been ${updatedUser.verified ? 'manually verified' : 'unverified'}.`,
      })
    } catch (error: any) {
      console.error("Error toggling verification:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "There was an error updating the verification status.",
      })
    }
  }

  // Handle delete user
  const handleDeleteUser = async () => {
    if (!userToDelete) return

    try {
      // Make the actual API call to delete the user
      const response = await fetch(`/api/users/${userToDelete.id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to delete user")
      }

      // Get the response data
      const result = await response.json()
      console.log('User deletion result:', result)

      // Update local state after successful API call
      setUsers(prev => prev.filter(user => user.id !== userToDelete.id))
      setFilteredUsers(prev => prev.filter(user => user.id !== userToDelete.id))

      // Close dialog
      setIsDeleteDialogOpen(false)

      // Show a detailed success message
      const deletedServices = result.deletedData?.services || 0
      const deletedAccounts = result.deletedData?.accounts || 0
      const deletedSessions = result.deletedData?.sessions || 0

      toast({
        title: "User deleted",
        description: `${userToDelete.name || userToDelete.email} has been deleted with ${deletedServices} services, ${deletedAccounts} accounts, and ${deletedSessions} sessions.`,
      })

      // Reset userToDelete
      setUserToDelete(null)
    } catch (error: any) {
      console.error("Error deleting user:", error)
      toast({
        variant: "destructive",
        title: "Error deleting user",
        description: error.message || "There was an error deleting the user.",
      })
    }
  }

  // Open edit dialog and populate form
  const openEditDialog = (user: User) => {
    setEditingUser(user)
    setName(user.name || "")
    setEmail(user.email || "")
    setPassword("")
    setRole(user.role || "user")
    setIsEditDialogOpen(true)
  }

  // Open delete confirmation dialog
  const openDeleteDialog = (user: User) => {
    setUserToDelete(user)
    setIsDeleteDialogOpen(true)
  }

  // Reset form fields
  const resetForm = () => {
    setName("")
    setEmail("")
    setPassword("")
    setRole("user")
    setEditingUser(null)
    setEmailError("")
  }

  // Open create dialog
  const openCreateDialog = () => {
    resetForm()
    setIsCreateDialogOpen(true)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">User Management</h2>
        <div className="flex items-center gap-3">
          <UserImportExport onImportComplete={fetchUsers} />
          <Button
            onClick={openCreateDialog}
            className="bg-primary text-white hover:bg-primary/90"
          >
            <UserPlus className="h-4 w-4 mr-2" /> Add New User
          </Button>
        </div>
      </div>

      <p className="text-muted-foreground">Manage user accounts and permissions</p>

      <div className="relative w-full md:w-1/3 mb-6">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-10 bg-background"
          placeholder="Search users..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Always show the main interface, handle loading in background */}
      {filteredUsers.length === 0 ? (
        <div className="bg-muted/40 rounded-lg p-8 text-center">
          <AlertCircle className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No users found</h3>
          <p className="text-muted-foreground mb-4">
            {searchQuery ? "No users match your search query." : "There are no users in the system."}
          </p>
          <Button onClick={openCreateDialog}>
            <UserPlus className="h-4 w-4 mr-2" /> Add New User
          </Button>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
          {/* Table Header - Fixed */}
          <div className="bg-muted/50 border-b border-gray-200 dark:border-gray-700">
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[600px]">
                <thead>
                  <tr>
                    <th className="px-4 py-3.5 text-sm font-medium uppercase tracking-wider text-gray-900 dark:text-gray-100 min-w-[200px]">USER</th>
                    <th className="px-4 py-3.5 text-sm font-medium uppercase tracking-wider text-gray-900 dark:text-gray-100 min-w-[250px]">EMAIL</th>
                    <th className="px-4 py-3.5 text-sm font-medium uppercase tracking-wider text-gray-900 dark:text-gray-100 min-w-[100px]">ROLE</th>
                    <th className="px-4 py-3.5 text-sm font-medium uppercase tracking-wider text-gray-900 dark:text-gray-100 min-w-[100px]">STATUS</th>
                    <th className="px-4 py-3.5 text-sm font-medium uppercase tracking-wider text-gray-900 dark:text-gray-100 min-w-[150px] text-right">ACTIONS</th>
                  </tr>
                </thead>
              </table>
            </div>
          </div>

          {/* Scrollable Table Body */}
          <div className="max-h-[500px] overflow-y-auto overflow-x-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-gray-100 dark:scrollbar-track-gray-800">
            <table className="w-full text-left min-w-[600px]">
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700 bg-background">
                {filteredUsers.map((user, index) => (
                  <tr
                    key={user.id}
                    className="hover:bg-blue-50/70 dark:hover:bg-blue-900/10 transition-colors duration-200 group"
                  >
                    <td className="px-4 py-4 whitespace-nowrap min-w-[200px]">
                      <div className="flex items-center">
                        <Avatar className="h-9 w-9 mr-3 border border-gray-200 dark:border-gray-600 group-hover:border-blue-300 dark:group-hover:border-blue-500 transition-colors duration-200">
                          <AvatarFallback className="bg-primary/10 text-primary group-hover:bg-blue-100 dark:group-hover:bg-blue-800/30 group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors duration-200">
                            {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium text-gray-900 dark:text-gray-100 group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors duration-200">{user.name}</div>
                          <div className="text-xs text-muted-foreground">ID: {user.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap min-w-[250px]">
                      <div>
                        <div className="font-medium text-gray-900 dark:text-gray-100 group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors duration-200">
                          {user.email}
                        </div>
                        <div className="mt-1 flex gap-1">
                          {user.emailVerified ? (
                            <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0 text-xs">
                              <Check className="mr-1 h-3 w-3" /> Email
                            </Badge>
                          ) : (
                            <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-0 text-xs">
                              No Email
                            </Badge>
                          )}
                          {user.verified && (
                            <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-0 text-xs">
                              <ShieldCheck className="mr-1 h-3 w-3" /> Verified
                            </Badge>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap min-w-[100px]">
                      <Badge
                        className={
                          user.role === 'admin'
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-900/30 transition-colors duration-200'
                            : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-200'
                        }
                      >
                        {user.role || 'user'}
                      </Badge>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap min-w-[100px]">
                      <Badge
                        className={
                          user.suspended
                            ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400 border-0'
                            : 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400 border-0'
                        }
                      >
                        {user.suspended ? (
                          <>
                            <Ban className="mr-1 h-3 w-3" /> Suspended
                          </>
                        ) : (
                          <>
                            <CheckCircle className="mr-1 h-3 w-3" /> Active
                          </>
                        )}
                      </Badge>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap min-w-[150px]">
                      <div className="flex items-center justify-end space-x-2">
                        <Button
                          onClick={() => handleToggleVerification(user)}
                          variant="ghost"
                          size="icon"
                          className={
                            user.verified
                              ? "h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20 transition-all duration-200"
                              : "h-8 w-8 text-gray-600 hover:text-gray-700 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-900/20 transition-all duration-200"
                          }
                          title={user.verified ? "Remove verification" : "Verify user"}
                        >
                          <ShieldCheck className="h-4 w-4" />
                        </Button>
                        <Button
                          onClick={() => handleToggleSuspension(user)}
                          variant="ghost"
                          size="icon"
                          className={
                            user.suspended
                              ? "h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-900/20 transition-all duration-200"
                              : "h-8 w-8 text-orange-600 hover:text-orange-700 hover:bg-orange-50 dark:text-orange-400 dark:hover:bg-orange-900/20 transition-all duration-200"
                          }
                          title={user.suspended ? "Unsuspend user" : "Suspend user"}
                        >
                          {user.suspended ? <CheckCircle className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
                        </Button>
                        <Button
                          onClick={() => openEditDialog(user)}
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20 transition-all duration-200"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          onClick={() => openDeleteDialog(user)}
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 transition-all duration-200"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Table Footer with Row Count */}
          <div className="bg-muted/30 border-t border-gray-200 dark:border-gray-700 px-4 py-3">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <div>
                Showing {filteredUsers.length} of {users.length} user{users.length !== 1 ? 's' : ''}
              </div>
              {searchQuery && (
                <div className="text-xs">
                  Filtered by: "{searchQuery}"
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create User Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New User</DialogTitle>
            <DialogDescription>
              Create a new user account in the system.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter full name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setEmailError("")
                }}
                placeholder="Enter email address"
                className={emailError ? "border-red-500 focus-visible:ring-red-500" : ""}
              />
              {emailError && (
                <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {emailError}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Select
                value={role}
                onValueChange={setRole}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateUser}>
              Create User
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>
              Update user account information.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Name</Label>
              <Input
                id="edit-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter full name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-email">Email</Label>
              <Input
                id="edit-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setEmailError("")
                }}
                placeholder="Enter email address"
                className={emailError ? "border-red-500 focus-visible:ring-red-500" : ""}
              />
              {emailError ? (
                <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {emailError}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Changing email will require verification.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-password">
                Password <span className="text-muted-foreground text-xs">(leave empty to keep unchanged)</span>
              </Label>
              <Input
                id="edit-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter new password"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-role">Role</Label>
              <Select
                value={role}
                onValueChange={setRole}
              >
                <SelectTrigger id="edit-role">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditUser}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete User Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete User</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this user? This will also permanently delete all their services, accounts, and other associated data. This action cannot be undone.
            </AlertDialogDescription>
            {userToDelete && (
              <div className="mt-4 p-3 border rounded bg-muted">
                <div className="font-medium">{userToDelete.name}</div>
                <div className="text-sm text-muted-foreground">{userToDelete.email}</div>
              </div>
            )}
            <div className="mt-4 flex items-center">
              <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
              <p className="text-sm font-medium text-red-500">
                Warning: All user data will be permanently deleted
              </p>
            </div>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteUser}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete User & All Data
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
} 