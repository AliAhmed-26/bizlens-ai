interface AuthButtonProps {
    loading: boolean;
    children: React.ReactNode;
}

export default function AuthButton({
    loading,
    children
}: AuthButtonProps) {

    return (
        <button
            type="submit"
            disabled={loading}
            className="mt-1 w-full rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 px-4 py-3 text-[15px] font-semibold text-white transition hover:opacity-90 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60"
        >
            {loading ? "Please wait..." : children}
        </button>
    );
}