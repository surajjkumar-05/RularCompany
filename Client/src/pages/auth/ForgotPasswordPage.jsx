import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, Loader2, CheckCircle } from "lucide-react";
import apiClient from "../../lib/axios";
import toast from "react-hot-toast";
import { useLanguage } from "../../context/LanguageContext";

const ForgotPasswordPage = () => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { t } = useLanguage();
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      await apiClient.post("/auth/forgot-password", { email: data.email });
      setIsSubmitted(true);
      toast.success(t("Reset link sent!"));
    } catch (error) {
      toast.error(t(error.response?.data?.message || "Something went wrong."));
    } finally {
      setIsLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="w-full max-w-md mx-auto p-8 bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 text-center">
        <div className="w-16 h-16 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={32} />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{t("Check your email")}</h2>
        <p className="text-gray-500 mb-8">
          {t("We've sent a password reset link to your email address. It will expire in 15 minutes.")}
        </p>
        <Link
          to="/auth/login"
          className="inline-flex items-center justify-center w-full py-3 px-4 bg-gray-50 text-gray-900 rounded-xl font-bold hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft size={18} className="mr-2" /> {t("Back to Login")}
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto p-8 bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{t("Forgot Password?")}</h2>
        <p className="text-gray-500">
          {t("No worries, we'll send you reset instructions.")}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">{t("Email Address")}</label>
          <div className="relative">
            <Mail className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
            <input
              {...register("email", { 
                required: t("Email is required"),
                pattern: { value: /^\S+@\S+$/i, message: t("Invalid email address") }
              })}
              type="email"
              placeholder={t("Enter your registered email")}
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all bg-gray-50 focus:bg-white"
            />
          </div>
          {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex justify-center items-center py-3 px-4 bg-black text-white rounded-xl font-bold hover:bg-gray-800 transition-all shadow-lg shadow-gray-200 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isLoading ? <Loader2 size={20} className="animate-spin" /> : t("Reset Password")}
        </button>
      </form>

      <div className="mt-8 text-center">
        <Link to="/auth/login" className="text-sm font-bold text-gray-500 hover:text-black flex items-center justify-center transition-colors">
          <ArrowLeft size={16} className="mr-2" /> {t("Back to Login")}
        </Link>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;