import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { useLanguage } from "../../../context/LanguageContext";
import toast from "react-hot-toast";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const LoginForm = () => {
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema), 
  });

  const onSubmit = async (data) => {
    try {
      await login(data);
      toast.success(t("Welcome back to Rular Company!"));
      navigate("/");
    } catch (error) {
      // setError("root", { 
      //   message: error.response?.data?.message || "Login failed. Please try again." 
      // });
      toast.error(t(error.response?.data?.message || "Login failed. Please try again."));
    }
  };

  return (
    <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
      <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
        
        <div>
          <label htmlFor="email" className="block text-sm font-medium leading-6 text-gray-900">
            {t("Email address")}
          </label>
          <div className="mt-2">
            <input
              id="email"
              type="email"
              autoComplete="email"
              {...register("email")} 
              className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6"
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">{t(errors.email.message)}</p>
            )}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="block text-sm font-medium leading-6 text-gray-900">
              {t("Password")}
            </label>
            <div className="text-sm">
              <Link to="#" className="font-semibold text-blue-600 hover:text-blue-500">
                {t("Forgot password?")}
              </Link>
            </div>
          </div>
          <div className="mt-2">
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              {...register("password")}
              className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6"
            />
             {errors.password && (
              <p className="mt-1 text-sm text-red-600">{t(errors.password.message)}</p>
            )}
          </div>
        </div>

        {errors.root && (
          <div className="rounded-md bg-red-50 p-4">
             <div className="text-sm text-red-700">{t(errors.root.message)}</div>
          </div>
        )}

        <div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full justify-center rounded-md bg-blue-600 px-3 py-1.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:bg-blue-300"
          >
            {isSubmitting ? t("Signing in...") : t("Sign in")}
          </button>
        </div>
      </form>

      <p className="mt-10 text-center text-sm text-gray-500">
        {t("Not a member?")}{" "}
        <Link to="/auth/register" className="font-semibold leading-6 text-blue-600 hover:text-blue-500">
          {t("Start a 14 day free trial")}
        </Link>
      </p>
    </div>
  );
};

export default LoginForm;