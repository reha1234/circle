import AuthLayout from "../context/AuthLayout";
import InputFloating from "../components/InputFloating";

export default function ResetPassword() {
  return (
    <AuthLayout>
      <h1 className="text-green-400 font-bold text-xl mb-1">circle</h1>
      <p className="text-[13px] mb-5 text-gray-300">Reset password</p>

      <form className="space-y-2">
        <InputFloating
          label="New Password"
          name="new_password"
          type="password"
          required
        />
        <InputFloating
          label="Confirm New Password"
          name="confirm_new_password"
          type="password"
          required
        />

        <button
          className="w-full py-[6px] rounded-full 
                     bg-green-500 text-black font-medium"
        >
          Create New Password
        </button>
      </form>
    </AuthLayout>
  );
}
