import { useState } from "react";
import { validateLogin } from "../utils/login_schema";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { login, pesanErrorLogin } from "../services/auth_service";
import logoMaf from "../assets/logo_maf.png";

const inputClass =
  "w-full rounded-full border-2 border-gray-300 px-4 py-2 text-sm italic placeholder:text-gray-400 focus:border-primary focus:outline-none";

function Logo({ className = "" }) {
  return (
    <img
      src={logoMaf}
      alt="Logo MAF"
      className={`object-contain ${className}`}
    />
  );
}

export default function Login() {
  const navigate = useNavigate();

  const [values, setValues] = useState({ username: "", password: "" });
  const [errors, setErrors] = useState({});
  const [pesan, setPesan] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPesan("");
    const result = validateLogin(values);
    setErrors(result.errors);
    if (!result.success) return;

    setLoading(true);
    try {
      await login(result.data);
      navigate("/beranda", { replace: true });
    } catch (error) {
      setPesan(pesanErrorLogin(error));
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-2">
      {/* Kiri: logo (hanya desktop) */}
      <div className="hidden items-center justify-center bg-white lg:flex">
        <Logo className="h-auto w-4/5 max-w-lg" />
      </div>

      {/* Kanan: form login */}
      <div className="flex min-h-screen flex-col bg-primary lg:items-center lg:justify-center">
        <h1 className="py-10 text-center text-4xl font-bold text-white lg:pb-6 lg:pt-0">
          LOG IN
        </h1>

        <div className="relative flex flex-1 flex-col lg:w-full lg:max-w-sm lg:flex-none">
          {/* Lapisan hijau muda di belakang kartu */}
          <div className="absolute inset-x-0 -top-3 bottom-0 rounded-t-[40px] bg-primary-light lg:rounded-[40px]" />

          <form
            onSubmit={handleSubmit}
            className="relative flex flex-1 flex-col rounded-t-[40px] bg-white px-8 py-10 lg:rounded-[40px]"
          >
            <label
              htmlFor="username"
              className="mb-1 text-sm font-medium text-black"
            >
              Username
            </label>
            <input
              id="username"
              name="username"
              type="text"
              value={values.username}
              onChange={handleChange}
              aria-invalid={Boolean(errors.username)}
              placeholder="Masukkan username...."
              className={inputClass}
            />
            {errors.username && (
              <p className="mt-1 text-xs text-red-600">{errors.username}</p>
            )}

            <label
              htmlFor="password"
              className="mb-1 mt-4 text-sm font-medium text-black"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={values.password}
                onChange={handleChange}
                aria-invalid={Boolean(errors.password)}
                placeholder="Masukkan password..."
                className={`${inputClass} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={
                  showPassword
                    ? "Sembunyikan password"
                    : "Tampilkan password"
                }
                aria-pressed={showPassword}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-primary focus:outline-none"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-red-600">{errors.password}</p>
            )}

            {pesan && (
              <p role="alert" className="mt-4 text-center text-xs text-red-600">
                {pesan}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-8 w-full rounded-full bg-primary py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
            >
              {loading ? "MEMPROSES..." : "LOG IN"}
            </button>

            {/* Logo di bawah form (hanya mobile) */}
            <Logo className="mx-auto mt-auto h-40 w-40 pt-8 lg:hidden" />
          </form>
        </div>
      </div>
    </div>
  );
}