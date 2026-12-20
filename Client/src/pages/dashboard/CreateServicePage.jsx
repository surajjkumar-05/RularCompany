import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useCategories } from "../../hooks/useCategories";
import { useCreateService } from "../../hooks/useCreateService";
import { useAuth } from "../../context/AuthContext";
import {
  UploadCloud,
  X,
  Loader2,
  IndianRupee,
  Clock,
  AlignLeft,
  ChevronLeft,
  MapPin,
  Navigation,
  Phone,
  AlertCircle
} from "lucide-react";
import toast from "react-hot-toast";
import { useLanguage } from "../../context/LanguageContext";

const CreateServicePage = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user, updateUser } = useAuth();

  const {
    data: categories = [],
    isLoading: isCategoriesLoading,
    isError: isCategoriesError,
  } = useCategories();
  const createServiceMutation = useCreateService();

  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm();

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);

  const [coordinates, setCoordinates] = useState({ lat: null, lng: null });
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationMessage, setLocationMessage] = useState({ type: "", text: "" });

  const currentAddress = watch("address");
  const [verifiedAddress, setVerifiedAddress] = useState("");

  const [phoneNumber, setPhoneNumber] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [needsPhoneInput] = useState(!user?.phoneNumber);

  // Image Handling
  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + selectedFiles.length > 5) {
      toast.error(t("You can't add more than 5 images."));
      return;
    }
    const newFiles = [...selectedFiles, ...files];
    setSelectedFiles(newFiles);

    const newPreviews = files.map(file => URL.createObjectURL(file));
    setPreviews([...previews, ...newPreviews]);
  };

  const removeImage = (index) => {
    const newFiles = selectedFiles.filter((_, i) => i !== index);
    const newPreviews = previews.filter((_, i) => i !== index);
    setSelectedFiles(newFiles);
    setPreviews(newPreviews);
  };

  // geocoading
  const verifyAddress = async () => {
    if (!currentAddress) {
      setLocationMessage({ type: "error", text: t("Please enter an address first.") });
      return;
    }
    setLocationLoading(true);
    setLocationMessage({ type: "", text: "" });

    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(currentAddress)}`);
      const data = await response.json();

      if (data && data.length > 0) {
        setCoordinates({ lat: data[0].lat, lng: data[0].lon });
        setVerifiedAddress(currentAddress);
        setLocationMessage({ type: "success", text: t("Location verified successfully!") });
      } else {
        setCoordinates({ lat: null, lng: null });
        setVerifiedAddress("");
        setLocationMessage({ type: "error", text: t("Could not find coordinates for this address.") });
      }
    } catch (error) {
      setLocationMessage({ type: "error", text: t("Failed to verify address.") });
    } finally {
      setLocationLoading(false);
    }
  };

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setLocationMessage({ type: "error", text: t("Geolocation is not supported by your browser.") });
      return;
    }
    setLocationLoading(true);
    setLocationMessage({ type: "", text: "" });

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setCoordinates({ lat: latitude, lng: longitude });

        try {
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const data = await response.json();
          if (data && data.display_name) {
            setValue("address", data.display_name);
            setVerifiedAddress(data.display_name);
            setLocationMessage({ type: "success", text: t("Location updated to current position!") });
          }
        } catch (error) {
          setLocationMessage({ type: "error", text: t("Got coordinates, but failed to fetch street name.") });
        } finally {
          setLocationLoading(false);
        }
      },
      (error) => {
        setLocationLoading(false);
        setLocationMessage({ type: "error", text: t("Please allow location permissions.") });
      }
    );
  };

  const onSubmit = (data) => {
    setPhoneError("");

    if (isCategoriesError || categories.length === 0) {
      toast.error(t("No service categories are available. Please ask an admin to seed categories."));
      return;
    }

    if (needsPhoneInput && (!phoneNumber || phoneNumber.trim().length < 8)) {
      setPhoneError(t("A valid mobile number is required so customers can contact you."));
      return;
    }

    if (selectedFiles.length === 0) {
      toast.error(t("Please upload at least one image."));
      return;
    }

    if (!coordinates.lat || !coordinates.lng || currentAddress !== verifiedAddress) {
      setLocationMessage({ type: "error", text: t("Address changed! You must verify your location before saving.") });
      return;
    }

    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("description", data.description);
    formData.append("price", data.price);
    formData.append("duration", data.duration);
    formData.append("category", data.category);

    formData.append("address", data.address);
    formData.append("lat", coordinates.lat);
    formData.append("lng", coordinates.lng);

    if (needsPhoneInput) {
      formData.append("phoneNumber", phoneNumber);
    }

    selectedFiles.forEach((file) => formData.append("images", file));

    createServiceMutation.mutate(formData, {
      onSuccess: () => {
        if (needsPhoneInput && phoneNumber) {
          updateUser({ ...user, phoneNumber });
        }
        toast.success(t("Service published successfully!"));
        navigate("/dashboard/services");
      },
      onError: (error) => {
        toast.error(t(error.response?.data?.message || "Failed to create service."));
      }
    });
  };

  if (user?.role !== "provider" && user?.role !== "admin") {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-blue-100 bg-blue-50 p-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900">{t("Provider access required")}</h1>
        <p className="mt-2 text-gray-600">
          {t("Your account is currently set up as a customer. Enable provider access in Settings before posting a service.")}
        </p>
        <Link
          to="/dashboard/settings"
          className="mt-6 inline-flex rounded-xl bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-700"
        >
          {t("Go to Settings")}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 lg:px-8 py-12">

      <div className="mb-10 flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="p-2.5 hover:bg-gray-100 rounded-full transition-colors border border-transparent hover:border-gray-200"
        >
          <ChevronLeft className="h-6 w-6 text-gray-600" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">{t("Create New Service")}</h1>
          <p className="text-gray-500 mt-2 text-lg">{t("Offer a new service to your community.")}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">

          <div className="lg:col-span-1 space-y-8 lg:sticky lg:top-24">
            <div>
              <label className="block text-sm font-bold text-gray-900 mb-2">{t("Upload Images")}</label>

              <div className={`
                border-2 border-dashed rounded-2xl p-6 text-center transition-all duration-200
                ${previews.length > 0 ? "border-gray-300 bg-gray-50/50" : "border-blue-200 bg-blue-50/50 hover:bg-blue-50 hover:border-blue-400 cursor-pointer"}
              `}>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="image-upload"
                />

                <label htmlFor="image-upload" className="cursor-pointer block">
                  <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto mb-3 shadow-sm text-blue-600 ring-4 ring-blue-50">
                    <UploadCloud size={24} />
                  </div>
                  <span className="text-sm font-bold text-gray-900 block">{t("Click to upload")}</span>
                  <span className="text-xs text-gray-500 mt-1 block">{t("Up to 10 images (Max 5MB each)")}</span>
                </label>
              </div>

              {previews.length > 0 && (
                <div className="grid grid-cols-2 gap-3 mt-4">
                  {previews.map((src, index) => (
                    <div key={index} className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200 shadow-sm">
                      <img src={src} alt={t("Preview")} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-2 right-2 bg-white/90 text-red-500 rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-all shadow-sm hover:bg-white cursor-pointer"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-gray-200 shadow-sm space-y-8">

            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-900">{t("Service Title")}</label>
              <input
                {...register("name", { required: t("Title is required") })}
                type="text"
                placeholder={t("e.g. Professional Deep Cleaning")}
                className="w-full px-4 py-3 rounded-xl border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none bg-gray-50/30 focus:bg-white"
              />
              {errors.name && <span className="text-red-500 text-xs font-medium">{errors.name.message}</span>}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-900">{t("Category")}</label>
              <div className="relative">
                <select
                  {...register("category", { required: t("Category is required") })}
                  disabled={isCategoriesLoading || isCategoriesError || categories.length === 0}
                  className="w-full px-4 py-3 rounded-xl border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none bg-gray-50/30 focus:bg-white appearance-none"
                >
                  <option value="">
                    {isCategoriesLoading ? t("Loading categories...") : t("Select a category...")}
                  </option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>{t(cat.name)}</option>
                  ))}
                </select>
              </div>
              {isCategoriesError && (
                <p className="text-sm text-red-600">{t("Could not load categories. Please refresh and try again.")}</p>
              )}
              {!isCategoriesLoading && !isCategoriesError && categories.length === 0 && (
                <p className="text-sm text-red-600">
                  {t("No categories are configured yet. An admin must run the category seed command before services can be posted.")}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-bold text-gray-900">{t("Price (₹)")}</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <IndianRupee className="h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                  </div>
                  <input
                    {...register("price", { required: t("Price is required"), min: 1 })}
                    type="number"
                    placeholder="999"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none bg-gray-50/30 focus:bg-white"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-gray-900">{t("Duration (mins)")}</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Clock className="h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                  </div>
                  <input
                    {...register("duration", { required: t("Duration is required") })}
                    type="number"
                    placeholder="60"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none bg-gray-50/30 focus:bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-900">{t("Service Location")}</label>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <MapPin className="h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                  </div>
                  <input
                    {...register("address", { required: t("Address is required") })}
                    type="text"
                    placeholder={t("e.g. MG Road, Bengaluru")}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none bg-gray-50/30 focus:bg-white"
                  />
                </div>

                <button
                  type="button"
                  onClick={verifyAddress}
                  disabled={locationLoading}
                  className="px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-colors whitespace-nowrap"
                >
                  {t("Verify")}
                </button>

                <button
                  type="button"
                  onClick={detectLocation}
                  disabled={locationLoading}
                  className="px-4 py-3 bg-blue-50 text-blue-600 hover:bg-blue-100 font-bold rounded-xl flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <Navigation size={18} />
                  {t("Detect")}
                </button>
              </div>

              {locationLoading && <p className="text-sm text-blue-500 flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> {t("Processing location...")}</p>}
              {locationMessage.text && (
                <p className={`text-sm font-medium ${locationMessage.type === 'success' ? 'text-green-600' : 'text-red-500'}`}>
                  {locationMessage.text}
                </p>
              )}
              {errors.address && <span className="text-red-500 text-xs font-medium">{errors.address.message}</span>}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-900">{t("Description")}</label>
              <div className="relative">
                <textarea
                  {...register("description", { required: t("Description is required") })}
                  rows={6}
                  placeholder={t("Detail what is included in your service...")}
                  className="w-full px-4 py-3 rounded-xl border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none bg-gray-50/30 focus:bg-white resize-y"
                />
                <AlignLeft className="absolute top-4 right-4 h-5 w-5 text-gray-300 pointer-events-none" />
              </div>
            </div>

            {needsPhoneInput && (
              <div className="bg-blue-50/50 border border-blue-100 p-5 rounded-2xl space-y-3">
                <div className="flex items-start gap-2 text-blue-800">
                  <AlertCircle size={18} className="shrink-0 mt-0.5" />
                  <p className="text-sm font-medium leading-relaxed">
                    {t("Provider Contact Required: We need your mobile number so customers can call you after booking.")}
                  </p>
                </div>

                <div className="relative">
                  <Phone className="absolute left-4 top-3.5 h-5 w-5 text-blue-400 pointer-events-none" />
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all bg-white"
                  />
                </div>
                {phoneError && <p className="text-red-500 text-xs font-bold">{phoneError}</p>}
              </div>
            )}

            <div className="pt-6 border-t border-gray-100 flex items-center justify-end gap-4">
              <button
                type="button"
                onClick={() => navigate("/dashboard/services")}
                className="px-6 py-3 rounded-xl text-gray-600 font-bold hover:bg-gray-50 transition-colors"
              >
                {t("Cancel")}
              </button>
              <button
                type="submit"
                disabled={createServiceMutation.isPending}
                className="px-8 py-3 bg-black text-white font-bold rounded-xl hover:bg-gray-800 transition-all shadow-lg shadow-gray-200 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed transform active:scale-95"
              >
                {createServiceMutation.isPending ? (
                  <>
                    <Loader2 className="animate-spin h-5 w-5" /> {t("Publishing...")}
                  </>
                ) : (
                  t("Publish Service")
                )}
              </button>
            </div>

          </div>
        </div>

      </form>
    </div>
  );
};

export default CreateServicePage;