import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowRight, Zap } from 'lucide-react';
import GuestLayout from '@/components/layout/GuestLayout';
import InputError from '@/components/InputError';
import InputLabel from '@/components/InputLabel';
import PrimaryButton from '@/components/PrimaryButton';
import TextInput from '@/components/TextInput';

function LoginPage({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (event) => {
        event.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <>
            <Head title="Log in | AsuraTECH" />

            <main className="space-y-6 text-mauve-900 sm:space-y-7 md:space-y-7 lg:space-y-8">
                <header className="text-center">
                    <Link href="/" className="mb-6 inline-flex items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum-700 focus-visible:ring-offset-2">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-plum-900 text-mist">
                            <Zap className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="text-2xl font-extrabold tracking-tight text-plum-900">
                            Asura<span className="text-magenta-600">TECH</span>
                        </span>
                    </Link>
                    <h1 className="text-3xl font-bold tracking-tight text-plum-950">Welcome back</h1>
                    <p className="mt-2 text-sm text-mauve-700">Sign in to your account to continue.</p>
                </header>

                {status && (
                    <p role="status" aria-live="polite" className="rounded-xl border border-plum-200 bg-plum-50 p-4 text-sm font-medium text-plum-900">
                        {status}
                    </p>
                )}

                <form onSubmit={submit} className="space-y-5 sm:space-y-6 md:space-y-6 lg:space-y-7">
                    <div className="space-y-2">
                        <InputLabel htmlFor="email" value="Email address" />
                        <TextInput
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            autoComplete="username"
                            required
                            aria-invalid={Boolean(errors.email)}
                            aria-describedby={errors.email ? 'email-error' : undefined}
                            onChange={(event) => setData('email', event.target.value)}
                            placeholder="you@example.com"
                            className="border-mauve-300 text-mauve-950 placeholder:text-mauve-500 focus:!border-plum-700 focus:!ring-plum-700"
                        />
                        {errors.email && (
                            <div id="email-error">
                                <InputError message={errors.email} />
                            </div>
                        )}
                    </div>

                    <div className="space-y-2">
                        <div className="flex items-center justify-between gap-3">
                            <InputLabel htmlFor="password" value="Password" />
                            {canResetPassword && (
                                <Link
                                    href={route('password.request')}
                                    className="rounded text-sm font-medium text-plum-800 underline-offset-4 hover:text-plum-950 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum-700 focus-visible:ring-offset-2"
                                >
                                    Forgot password?
                                </Link>
                            )}
                        </div>
                        <TextInput
                            id="password"
                            type="password"
                            name="password"
                            value={data.password}
                            autoComplete="current-password"
                            required
                            aria-invalid={Boolean(errors.password)}
                            aria-describedby={errors.password ? 'password-error' : undefined}
                            onChange={(event) => setData('password', event.target.value)}
                            placeholder="Enter your password"
                            className="border-mauve-300 text-mauve-950 placeholder:text-mauve-500 focus:!border-plum-700 focus:!ring-plum-700"
                        />
                        {errors.password && (
                            <div id="password-error">
                                <InputError message={errors.password} />
                            </div>
                        )}
                    </div>

                    <label className="flex items-center gap-2 text-sm text-mauve-800">
                        <input
                            id="remember"
                            name="remember"
                            type="checkbox"
                            checked={data.remember}
                            onChange={(event) => setData('remember', event.target.checked)}
                            className="h-4 w-4 rounded border-mauve-400 accent-plum-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum-700 focus-visible:ring-offset-2"
                        />
                        Remember me
                    </label>

                    <PrimaryButton
                        type="submit"
                        disabled={processing}
                        className="w-full rounded-xl !bg-plum-900 px-4 py-3 text-sm font-semibold text-mist hover:!bg-plum-800 focus-visible:!ring-plum-700"
                    >
                        {processing ? (
                            <>
                                <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none" aria-hidden="true" />
                                Signing in...
                            </>
                        ) : (
                            <>
                                Sign in
                                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
                            </>
                        )}
                    </PrimaryButton>
                </form>

                <p className="text-center text-sm text-mauve-700">
                    New to AsuraTECH?{' '}
                    <Link
                        href={route('register')}
                        className="rounded font-semibold text-plum-800 underline-offset-4 hover:text-plum-950 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum-700 focus-visible:ring-offset-2"
                    >
                        Create an account
                    </Link>
                </p>
            </main>
        </>
    );
}

LoginPage.layout = (page) => <GuestLayout>{page}</GuestLayout>;

export default LoginPage;
