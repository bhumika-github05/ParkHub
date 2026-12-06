
import { useEffect, useState } from 'react'
import {
  UserRound,
  Mail,
  Phone,
  LockKeyhole,
  Save,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react'

import api from '../../services/api'

function Profile() {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    role: '',
  })

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Fetch customer profile
  const fetchProfile = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/auth/profile')

      setProfile(response.data.user)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load your profile.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProfile()
  }, [])

  // Update profile information
  const handleProfileUpdate = async (e) => {
    e.preventDefault()

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const response = await api.put('/auth/profile', {
        name: profile.name,
        phone: profile.phone,
      })

      setProfile(response.data.user)
      setSuccess('Your profile has been updated successfully.')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update your profile.'
      )
    } finally {
      setSaving(false)
    }
  }

  // Update password
  const handlePasswordChange = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    if (passwords.newPassword.length < 8) {
      setError('New password must contain at least 8 characters.')
      return
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      setError('New password and confirm password do not match.')
      return
    }

    try {
      setChangingPassword(true)

      const response = await api.put('/auth/change-password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      })

      setSuccess(
        response.data.message || 'Password changed successfully.'
      )

      setPasswords({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to change password.'
      )
    } finally {
      setChangingPassword(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <LoaderCircle
          size={38}
          className="animate-spin text-cyan-500"
        />
        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
          Loading your profile...
        </p>
      </div>
    )
  }

  return (
    <div className="px-5 py-8 text-slate-900 dark:text-white sm:px-8 lg:px-10">
      <div className="mx-auto max-w-6xl">

        {/* Page Heading */}
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold text-cyan-500">
            ACCOUNT SETTINGS
          </p>

          <h1 className="text-3xl font-extrabold">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Manage your personal information and account security.
          </p>
        </div>

        {/* Notifications */}
        {error && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-500/30 dark:bg-green-500/10 dark:text-green-400">
            <CheckCircle2 size={20} />
            {success}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-3">

          {/* Profile Information */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#102B40] lg:col-span-2">

            <div className="mb-7 flex items-center gap-3">
              <div className="rounded-xl bg-cyan-100 p-3 text-cyan-600 dark:bg-cyan-500/10 dark:text-cyan-400">
                <UserRound size={23} />
              </div>

              <div>
                <h2 className="text-xl font-bold">
                  Personal Information
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Update your account details.
                </p>
              </div>
            </div>

            <form onSubmit={handleProfileUpdate} className="space-y-5">

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Full Name
                </label>

                <div className="relative">
                  <UserRound
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        name: e.target.value,
                      })
                    }
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 outline-none transition focus:border-cyan-500 dark:border-slate-700 dark:bg-[#091D31]"
                    placeholder="Enter your name"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="email"
                    value={profile.email}
                    disabled
                    className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 py-3 pl-11 pr-4 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                  />
                </div>

                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  Email address cannot be changed here.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Phone Number
                </label>

                <div className="relative">
                  <Phone
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="tel"
                    value={profile.phone || ''}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        phone: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 outline-none transition focus:border-cyan-500 dark:border-slate-700 dark:bg-[#091D31]"
                    placeholder="Enter your phone number"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Account Role
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-[#091D31]">
                  <ShieldCheck className="text-cyan-500" />
                  <span className="text-sm font-semibold capitalize">
                    {profile.role}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-6 py-3 font-bold text-[#061827] transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <LoaderCircle size={19} className="animate-spin" />
                ) : (
                  <Save size={19} />
                )}
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

            </form>
          </section>

          {/* Account Summary */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#102B40]">

            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-cyan-100 p-3 text-cyan-600 dark:bg-cyan-500/10 dark:text-cyan-400">
                <ShieldCheck size={23} />
              </div>

              <h2 className="text-xl font-bold">
                Account Overview
              </h2>
            </div>

            <div className="flex flex-col items-center py-5 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-cyan-500 text-3xl font-extrabold text-[#061827]">
                {profile.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>

              <h3 className="mt-4 text-xl font-bold">
                {profile.name}
              </h3>

              <p className="mt-1 break-all text-sm text-slate-500 dark:text-slate-400">
                {profile.email}
              </p>

              <span className="mt-4 rounded-full bg-cyan-100 px-4 py-1.5 text-xs font-bold capitalize text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-400">
                {profile.role} Account
              </span>
            </div>

            <div className="mt-5 rounded-xl bg-slate-50 p-4 dark:bg-[#091D31]">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Account Security
              </p>
              <p className="mt-2 text-sm font-semibold">
                <ShieldCheck
                  size={16}
                  className="mr-2 inline text-green-500"
                />
                Password protected
              </p>
            </div>

          </section>

        </div>

        {/* Change Password */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#102B40]">

          <div className="mb-7 flex items-center gap-3">
            <div className="rounded-xl bg-cyan-100 p-3 text-cyan-600 dark:bg-cyan-500/10 dark:text-cyan-400">
              <LockKeyhole size={23} />
            </div>

            <div>
              <h2 className="text-xl font-bold">
                Change Password
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Keep your ParkHub account secure.
              </p>
            </div>
          </div>

          <form
            onSubmit={handlePasswordChange}
            className="grid gap-5 md:grid-cols-3"
          >

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Current Password
              </label>

              <input
                type="password"
                value={passwords.currentPassword}
                onChange={(e) =>
                  setPasswords({
                    ...passwords,
                    currentPassword: e.target.value,
                  })
                }
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-[#091D31]"
                placeholder="Current password"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                New Password
              </label>

              <input
                type="password"
                value={passwords.newPassword}
                onChange={(e) =>
                  setPasswords({
                    ...passwords,
                    newPassword: e.target.value,
                  })
                }
                required
                minLength={8}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-[#091D31]"
                placeholder="New password"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Confirm New Password
              </label>

              <input
                type="password"
                value={passwords.confirmPassword}
                onChange={(e) =>
                  setPasswords({
                    ...passwords,
                    confirmPassword: e.target.value,
                  })
                }
                required
                minLength={8}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-[#091D31]"
                placeholder="Confirm new password"
              />
            </div>

            <div className="md:col-span-3">
              <button
                type="submit"
                disabled={changingPassword}
                className="flex items-center justify-center gap-2 rounded-xl border border-cyan-500 px-6 py-3 font-bold text-cyan-600 transition hover:bg-cyan-500 hover:text-[#061827] disabled:cursor-not-allowed disabled:opacity-60 dark:text-cyan-400 dark:hover:text-[#061827]"
              >
                {changingPassword ? (
                  <LoaderCircle size={19} className="animate-spin" />
                ) : (
                  <LockKeyhole size={19} />
                )}
                {changingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </div>

          </form>
        </section>

      </div>
    </div>
  )
}

export default Profile
