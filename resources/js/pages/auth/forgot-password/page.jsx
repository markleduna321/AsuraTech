import { Head, Link, useForm } from '@inertiajs/react';
import GuestLayout from '@/components/layout/GuestLayout';
import InputError from '@/components/ui/InputError';
import InputLabel from '@/components/ui/InputLabel';
import PrimaryButton from '@/components/ui/PrimaryButton';
import TextInput from '@/components/ui/TextInput';

function ForgotPasswordPage({ status }) {
    const { data, setData, post, processing, errors } = useForm({ email: '' });

    const submit = (event) => {
        event.preventDefault();
        post(route('password.email'));
    };

    return (
        <>
            <Head title="Forgot password" />
            <div className="space-y-5 sm:space-y-6 md:space-y-7 lg:space-y-8">
                <header>
                    <h1 className="text-2xl font-bold text-plum-950">Forgot your password?</h1>
                    <p className="mt-2 text-sm text-mauve-700">
                        Enter your email address and we’ll send you a password reset link.
                    </p>
                </header>

                {status && (
                    <div role="status" className="rounded-xl border border-plum-200 bg-plum-50 p-3 text-sm text-plum-900">
                        {status}
                    </div>
                )}

                <form onSubmit={submit} className="space-y-5 sm:space-y-6 md:space-y-6 lg:space-y-7">
                    <div>
                        <InputLabel htmlFor="email" value="Email address" />
                        <TextInput
                            id="email"
                            name="email"
                            type="email"
                            value={data.email}
                            onChange={(event) => setData('email', event.target.value)}
                            autoComplete="username"
                            required
                            aria-invalid={Boolean(errors.email)}
                            aria-describedby={errors.email ? 'email-error' : undefined}
                        />
                        {errors.email && (
                            <div id="email-error">
                                <InputError message={errors.email} className="mt-1" />
                            </div>
                        )}
                    </div>

                    <PrimaryButton type="submit" className="w-full" disabled={processing} loading={processing}>
                        {processing ? 'Sending...' : 'Email password reset link'}
                    </PrimaryButton>
                </form>

                <p className="text-center text-sm text-mauve-700">
                    <Link href={route('login')} className="rounded font-medium text-plum-800 underline-offset-4 hover:text-plum-950 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum-700 focus-visible:ring-offset-2">
                        Back to log in
                    </Link>
                    <span className="mx-2">·</span>
                    <Link href={route('register')} className="rounded font-medium text-plum-800 underline-offset-4 hover:text-plum-950 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum-700 focus-visible:ring-offset-2">
                        Create an account
                    </Link>
                </p>
            </div>
        </>
    );
}

ForgotPasswordPage.layout = (page) => <GuestLayout>{page}</GuestLayout>;

export default ForgotPasswordPage;
