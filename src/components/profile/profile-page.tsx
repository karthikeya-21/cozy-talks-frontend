"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { ApiError } from "@/lib/api";
import { api } from "@/lib/api";
import { AvatarBadge } from "@/components/layout/avatar-badge";
import { useAuth } from "@/components/providers/auth-provider";
import { useToast } from "@/components/providers/toast-provider";

function Card({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[1.1rem] bg-slate-900/70 p-4 shadow-xl shadow-slate-950/10 sm:rounded-[1.4rem] sm:p-6">
      <header>
        <h2 className="text-lg font-medium text-slate-100">{title}</h2>
        <p className="mt-1 text-sm text-slate-400">{description}</p>
      </header>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Field({
  label,
  value,
  type = "text",
  onChange,
}: {
  label: string;
  value: string;
  type?: string;
  onChange?: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-200">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        className="block w-full rounded-2xl border border-white/10 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
      />
    </label>
  );
}

export function ProfilePage() {
  const router = useRouter();
  const {
    auth: { user, token },
    logout,
    updateProfile,
  } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  return (
    <div className="py-4">
      <div className="mx-auto max-w-5xl space-y-4 px-3 sm:space-y-6 sm:px-6 lg:px-8">
        <Card title="Profile Photo" description="Upload and save a new profile photo.">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
            <AvatarBadge
              seed={user.avatarSeed}
              color={user.avatarColor}
              avatarUrl={user.avatarUrl}
              className="h-20 w-20 text-2xl sm:h-24 sm:w-24 sm:text-3xl"
            />
            <div className="flex-1">
              <p className="text-sm text-slate-300">
                Choose an image and save it to your account.
              </p>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <label className="inline-flex min-w-0 cursor-pointer items-center justify-center rounded-xl border border-dashed border-white/15 bg-white/5 px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10 sm:justify-start">
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={(event) => setAvatarFile(event.target.files?.[0] ?? null)}
                  />
                  <span className="truncate">{avatarFile ? avatarFile.name : "Choose file"}</span>
                </label>
                <button
                  type="button"
                  onClick={async () => {
                    if (!avatarFile) {
                      showToast({
                        variant: "error",
                        title: "No file selected",
                        description: "Choose an image before uploading.",
                      });
                      return;
                    }

                    try {
                      const uploaded = await api.uploadImage(token, avatarFile);
                      await updateProfile({ avatarUrl: uploaded.url });
                      setAvatarFile(null);
                      showToast({
                        variant: "success",
                        title: "Avatar updated",
                        description: "Your profile photo was updated successfully.",
                      });
                    } catch (error) {
                      const message =
                        error instanceof ApiError ? error.message : "Avatar upload failed.";
                      showToast({
                        variant: "error",
                        title: "Avatar upload failed",
                        description: message,
                      });
                    }
                  }}
                  className="w-full rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100 sm:w-auto"
                >
                  Upload Image
                </button>
                {user.avatarUrl ? (
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await updateProfile({ avatarUrl: null });
                        setAvatarFile(null);
                        showToast({
                          variant: "success",
                          title: "Photo removed",
                          description: "Your profile photo was removed successfully.",
                        });
                      } catch (error) {
                        const message =
                          error instanceof ApiError ? error.message : "Could not remove profile photo.";
                        showToast({
                          variant: "error",
                          title: "Remove failed",
                          description: message,
                        });
                      }
                    }}
                    className="w-full rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/5 sm:w-auto"
                  >
                    Remove Photo
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        </Card>

        <Card
          title="Profile Details"
          description="Update your name and email address."
        >
          <form
            className="space-y-4 sm:space-y-5"
            onSubmit={async (event) => {
              event.preventDefault();
              try {
                await updateProfile({ name, email });
                showToast({
                  variant: "success",
                  title: "Profile updated",
                  description: "Your profile details were saved successfully.",
                });
              } catch (error) {
                const message =
                  error instanceof ApiError ? error.message : "Profile update failed.";
                showToast({
                  variant: "error",
                  title: "Profile update failed",
                  description: message,
                });
              }
            }}
          >
            <Field label="Name" value={name} onChange={setName} />
            <Field label="Email" value={email} type="email" onChange={setEmail} />
            <button
              type="submit"
              className="w-full rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100 sm:w-auto"
            >
              Save Changes
            </button>
          </form>
        </Card>

        <Card
          title="Password"
          description="Change your password to keep your account secure."
        >
          <form
            className="space-y-4 sm:space-y-5"
            onSubmit={async (event) => {
              event.preventDefault();
              if (!currentPassword || !newPassword || newPassword !== confirmPassword) {
                showToast({
                  variant: "error",
                  title: "Password update failed",
                  description: "Fill all fields and make sure the new passwords match.",
                });
                return;
              }

              try {
                await api.updatePassword(token, {
                  currentPassword,
                  newPassword,
                });
                setCurrentPassword("");
                setNewPassword("");
                setConfirmPassword("");
                showToast({
                  variant: "success",
                  title: "Password updated",
                  description: "Your password was changed successfully.",
                });
              } catch (error) {
                const message =
                  error instanceof ApiError ? error.message : "Password update failed.";
                showToast({
                  variant: "error",
                  title: "Password update failed",
                  description: message,
                });
              }
            }}
          >
            <Field label="Current Password" type="password" value={currentPassword} onChange={setCurrentPassword} />
            <Field label="New Password" type="password" value={newPassword} onChange={setNewPassword} />
            <Field
              label="Confirm Password"
              type="password"
              value={confirmPassword}
              onChange={setConfirmPassword}
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100 sm:w-auto"
            >
              Update Password
            </button>
          </form>
        </Card>

        <Card
          title="Delete Account"
          description="Once your account is deleted, all of its resources and data will be permanently deleted."
        >
          <div className="space-y-4">
            <p className="text-sm text-slate-400">
              This flow now calls the backend delete endpoint with password confirmation so the full profile experience
              feels complete.
            </p>
            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="w-full rounded-xl bg-rose-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-rose-400 sm:w-auto"
            >
              Delete Account
            </button>
          </div>
        </Card>

      </div>

      {showDeleteModal ? (
        <div className="fixed inset-0 z-[55] flex items-center justify-center bg-slate-950/70 px-4">
          <div className="w-full max-w-md rounded-[1.25rem] border border-white/10 bg-slate-900 p-5 shadow-2xl shadow-slate-950/30">
            <h3 className="text-lg font-semibold text-white">Delete account?</h3>
            <p className="mt-2 text-sm text-slate-400">
              Enter your password to confirm the final protected delete action.
            </p>

            <div className="mt-5">
              <Field
                label="Password"
                type="password"
                value={deletePassword}
                onChange={setDeletePassword}
              />
            </div>

            <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeletePassword("");
                }}
                className="w-full rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/5 sm:w-auto"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!deletePassword) {
                    showToast({
                      variant: "error",
                      title: "Password required",
                      description: "Enter a password to complete the protected delete flow.",
                    });
                    return;
                  }

                  try {
                    await api.deleteAccount(token, deletePassword);
                    setShowDeleteModal(false);
                    setDeletePassword("");
                    showToast({
                      variant: "success",
                      title: "Account deleted",
                      description: "Your account was removed successfully.",
                    });
                    logout();
                    router.push("/register");
                  } catch (error) {
                    const message =
                      error instanceof ApiError ? error.message : "Account deletion failed.";
                    showToast({
                      variant: "error",
                      title: "Delete failed",
                      description: message,
                    });
                  }
                }}
                className="w-full rounded-xl bg-rose-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-400 sm:w-auto"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
