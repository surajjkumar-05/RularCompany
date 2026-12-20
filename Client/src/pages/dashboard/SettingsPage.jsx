import { useForm } from "react-hook-form";
import { useAuth } from "../../context/AuthContext";
import { useUpdateProfile } from "../../hooks/useUpdateProfile";
import { useBecomeProvider } from "../../hooks/useBecomeProvider";
import { User, Mail, Lock, Camera, Save, Loader2, Phone } from "lucide-react";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { useLanguage } from "../../context/LanguageContext";

const SettingsPage = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const updateProfileMutation = useUpdateProfile();
  const becomeProviderMutation = useBecomeProvider();

  const { register, handleSubmit, reset, watch, formState: { isDirty, errors } } = useForm();

  const [preview, setPreview] = useState(user?.profileImage || null);
  const [selectedFile, setSelectedFile] = useState(null);

  const newPasswordValue = watch("password");

  useEffect(() => {
    if (user) {
      reset({
        name: user.name,
        email: user.email,
        bio: user.bio || "",
        phoneNumber: user.phoneNumber || "",
      });
      setPreview(user.profileImage);
    }
  }, [user, reset]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const onSubmit = (data) => {
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("bio", data.bio);
    formData.append("phoneNumber", data.phoneNumber);

    if (data.password) {
      formData.append("password", data.password);
      formData.append("currentPassword", data.currentPassword);
    }

    if (selectedFile) {
      formData.append("profileImage", selectedFile);
    }
    updateProfileMutation.mutate(formData, {
      onSuccess: () => {
        toast.success(t("Profile updated successfully!"));
        setSelectedFile(null);
        reset({ ...data, currentPassword: "", password: "" }); 
      },
      onError: (error) => {
        toast.error(t(error.response?.data?.message || "Failed to update profile"));
      }
    });
  };

  return (
    <div className="max-w-4xl mx-auto pb-20">

      <div className="mb-10">
        <h1 className="text-3xl font-bold text-gray-900">{t("Account Settings")}</h1>
        <p className="text-gray-500 mt-2">{t("Manage your profile and security preferences.")}</p>
      </div>

      {user?.role === "user" && (
        <div className="mb-8 rounded-2xl border border-blue-100 bg-blue-50 p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-gray-900">{t("Want to offer services?")}</h2>
            <p className="mt-1 text-sm text-gray-600">{t("Enable provider access to publish and manage your services.")}</p>
          </div>
          <button
            type="button"
            onClick={() => becomeProviderMutation.mutate(undefined, {
              onSuccess: () => toast.success(t("Provider access enabled. You can now post services.")),
              onError: (error) => toast.error(t(error.response?.data?.message || "Could not enable provider access.")),
            })}
            disabled={becomeProviderMutation.isPending}
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {becomeProviderMutation.isPending ? t("Enabling...") : t("Become a Provider")}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        <div className="lg:col-span-1">
          <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm text-center sticky top-24">

            <div className="relative inline-block mb-4 group">
              <div className="h-32 w-32 rounded-full overflow-hidden border-4 border-white shadow-lg bg-gray-100 mx-auto">
                {preview ? (
                  <img src={preview} alt={t("Profile")} className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-gray-400 bg-gray-50">
                    <User size={48} />
                  </div>
                )}
              </div>

              <label
                htmlFor="avatar-upload"
                className="absolute bottom-1 right-1 bg-blue-600 text-white p-2.5 rounded-full cursor-pointer hover:bg-blue-700 transition shadow-md"
              >
                <Camera size={16} />
              </label>
              <input
                type="file"
                id="avatar-upload"
                className="hidden"
                accept="image/*"
                onChange={handleImageChange}
              />
            </div>

            <h2 className="text-xl font-bold text-gray-900">{user?.name}</h2>
            <p className="text-sm text-gray-500 mb-4 capitalize">{t(user?.role)}</p>

            <div className="text-xs text-gray-400 bg-gray-50 py-2 px-4 rounded-full inline-block">
              {t("Member since")} {user?.createdAt ? new Date(user.createdAt).getFullYear() : '2024'}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">

            <div className="p-8 space-y-6">
              <h3 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-4">
                {t("Profile Details")}
              </h3>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">{t("Full Name")}</label>
                <div className="relative">
                  <User className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
                  <input
                    {...register("name")}
                    type="text"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all bg-gray-50 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">{t("Mobile Number")}</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
                  <input
                    {...register("phoneNumber", {
                      pattern: {
                        value: /^[0-9+\-\s()]*$/,
                        message: t("Invalid phone number format")
                      }
                    })}
                    type="tel"
                    placeholder="+91 9876543210"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all bg-gray-50 focus:bg-white"
                  />
                </div>
                {errors.phoneNumber && <p className="text-red-500 text-xs mt-1">{errors.phoneNumber.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">{t("Email Address")}</label>
                <div className="relative opacity-60 cursor-not-allowed">
                  <Mail className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
                  <input
                    {...register("email")}
                    type="email"
                    disabled
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-100 text-gray-500"
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1.5 ml-1">{t("Email cannot be changed.")}</p>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">{t("Bio / About Me")}</label>
                <textarea
                  {...register("bio")}
                  rows={4}
                  placeholder={t("Tell clients about your experience...")}
                  className="w-full p-4 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all bg-gray-50 focus:bg-white resize-y"
                />
              </div>

              <h3 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-4 pt-4">
                {t("Security")}
              </h3>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">{t("Current Password")}</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
                  <input
                    {...register("currentPassword", { 
                      required: newPasswordValue ? t("Current password is required to set a new one") : false 
                    })}
                    type="password"
                    placeholder={t("Enter current password if changing it")}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all bg-gray-50 focus:bg-white"
                  />
                </div>
                {errors.currentPassword && <p className="text-red-500 text-xs mt-1">{errors.currentPassword.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">{t("New Password")}</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
                  <input
                    {...register("password", { 
                      minLength: { value: 6, message: t("Min 6 chars") } 
                    })}
                    type="password"
                    placeholder={t("Leave blank to keep current password")}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all bg-gray-50 focus:bg-white"
                  />
                </div>
                 {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
              </div>
            </div>

            <div className="bg-gray-50 px-8 py-5 border-t border-gray-100 flex items-center justify-end">
              <button
                type="submit"
                disabled={updateProfileMutation.isPending || (!isDirty && !selectedFile)}
                className="flex items-center gap-2 bg-black text-white px-6 py-3 rounded-xl font-bold hover:bg-gray-800 transition-all shadow-lg shadow-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {updateProfileMutation.isPending ? (
                  <>
                    <Loader2 className="animate-spin" size={18} /> {t("Saving...")}
                  </>
                ) : (
                  <>
                    <Save size={18} /> {t("Save Changes")}
                  </>
                )}
              </button>
            </div>

          </form>
        </div>

      </div>
    </div>
  );
};

export default SettingsPage;