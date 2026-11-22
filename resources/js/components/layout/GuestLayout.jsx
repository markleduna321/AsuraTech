export default function GuestLayout({ children }) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-mist px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
            <div className="w-full max-w-md rounded-2xl border border-mauve-200 bg-white p-5 shadow-lg shadow-plum-950/5 sm:p-7 md:p-8">
                {children}
            </div>
        </div>
    );
}
