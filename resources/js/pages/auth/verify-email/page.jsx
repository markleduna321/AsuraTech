import { Head, Link, useForm } from '@inertiajs/react';
import GuestLayout from '@/components/layout/GuestLayout';
import PrimaryButton from '@/components/ui/PrimaryButton';

function VerifyEmailPage({ status, email }) {
    const { post, processing } = useForm({});
    const verificationSent = status === 'verification-link-sent';

    const submit = (event) => {
        event.preventDefault();
        post(route('verification.send'));
    };

    return (
        <>
            <Head title="Verify your email" />
            <div className="space-y-5 sm:space-y-6 md:space-y-7 lg:space-y-8">
                <header>
                    <h1 className="text-2xl font-bold text-plum-950">Verify your email address</h1>
                    <p className="mt-2 text-sm text-mauve-700">
                        Thanks for signing up. Before getting started, please verify your email
                        {email ? <> address <strong>{email}</strong></> : ' address'} by following the link we sent you.
                    </p>
                </header>

                {verificationSent && (
                    <div role="status" className="rounded-xl border border-plum-200 bg-plum-50 p-3 text-sm text-plum-900">
                        A new verification link has been sent to your email address.
                    </div>
                )}

                <form onSubmit={submit}>
                    <PrimaryButton type="submit" className="w-full" disabled={processing} loading={processing}>
                        {processing ? 'Sending...' : 'Resend verification email'}
                    </PrimaryButton>
                </form>

                <p className="text-center text-sm text-mauve-700">
                    Need to use another account?{' '}
                    <Link href={route('login')} className="rounded font-medium text-plum-800 underline-offset-4 hover:text-plum-950 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum-700 focus-visible:ring-offset-2">
                        Log in
                    </Link>
                </p>
            </div>
        </>
    );
}

VerifyEmailPage.layout = (page) => <GuestLayout>{page}</GuestLayout>;

export default VerifyEmailPage;
