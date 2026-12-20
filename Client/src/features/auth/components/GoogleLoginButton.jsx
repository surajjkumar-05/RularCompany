import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useLanguage } from "../../../context/LanguageContext";

const GoogleLoginButton = () => {
    const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    const { loginWithGoogle } = useAuth();
    const navigate = useNavigate();
    const { language, t } = useLanguage();

    const handleSuccess = async (credentialResponse) => {
        try {
            await loginWithGoogle(credentialResponse.credential);
            toast.success(t("Successfully logged in with Google!"));
            navigate("/");
        } catch (error) {
            toast.error(error.response?.data?.message || t("Google Login Failed"));
        }
    };

    const handleError = () => {
        toast.error(
            `${t("Google blocked sign-in for")} ${window.location.origin}. ${t("Add this exact origin to Google OAuth Authorized JavaScript origins.")}`
        );
    };

    return (
        <div className="w-full mt-6 flex flex-col items-center">
            <div className="relative w-full mb-6">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-white text-gray-500 font-medium">{t("Or continue with")}</span>
                </div>
            </div>

            <div className="w-full flex justify-center h-[44px]">
                {googleClientId ? (
                    <GoogleLogin
                        onSuccess={handleSuccess}
                        onError={handleError}
                        theme="outline"
                        shape="pill"
                        size="large"
                        locale={language === "hi" ? "hi" : "en"}
                        text="continue_with"
                        logo_alignment="center"
                    />
                ) : (
                    <p role="alert" className="text-sm text-red-600">
                        {t("Google sign-in is not configured. Set VITE_GOOGLE_CLIENT_ID in Client/.env.")}
                    </p>
                )}
            </div>
        </div>
    );
};

export default GoogleLoginButton;