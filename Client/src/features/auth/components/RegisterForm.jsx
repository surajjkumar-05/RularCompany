import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import apiClient from "../../../lib/axios"; 
import { useLanguage } from "../../../context/LanguageContext";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["user", "provider"], { 
    errorMap: () => ({ message: "Please select who you are" }) 
  }),
});

const RegisterForm = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: "user",
    },
  });

  const onSubmit = async (data) => {
    try {
      await apiClient.post("/auth/register", data);
      
      navigate("/auth/login");
    } catch (error) {
      setError("root", {
        message: error.response?.data?.message || "Registration failed. Try again.",
      });
    }
  };

  return (
    <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
      <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
        
        <div>
          <label htmlFor="name" className="block text-sm font-medium leading-6 text-gray-900">
            Full Name
          </label>
          <div className="mt-2">
            <input
              id="name"
              type="text"
              {...register("name")}
              className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6"
            />
            {errors.name && <p className="mt-1 text-sm text-red-600">{t(errors.name.message)}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium leading-6 text-gray-900">
            Email address
          </label>
          <div className="mt-2">
            <input
              id="email"
              type="email"
              {...register("email")}
              className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6"
            />
            {errors.email && <p className="mt-1 text-sm text-red-600">{t(errors.email.message)}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium leading-6 text-gray-900">
            Password
          </label>
          <div className="mt-2">
            <input
              id="password"
              type="password"
              {...register("password")}
              className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6"
            />
            {errors.password && <p className="mt-1 text-sm text-red-600">{t(errors.password.message)}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="role" className="block text-sm font-medium leading-6 text-gray-900">
            {t("I want to...")}
          </label>
          <div className="mt-2">
            <select
              id="role"
              {...register("role")}
              className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6"
            >
              <option value="user">{t("Book Services (Customer)")}</option>
              <option value="provider">{t("Offer Services (Provider)")}</option>
            </select>
            {errors.role && <p className="mt-1 text-sm text-red-600">{t(errors.role.message)}</p>}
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
            {isSubmitting ? t("Creating account...") : t("Create account")}
          </button>
        </div>
      </form>

      <p className="mt-10 text-center text-sm text-gray-500">
        {t("Already have an account?")}{" "}
        <Link to="/auth/login" className="font-semibold leading-6 text-blue-600 hover:text-blue-500">
          {t("Sign in here")}
        </Link>
      </p>
    </div>
  );
};

export default RegisterForm;