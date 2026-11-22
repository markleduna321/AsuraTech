import { Head, Link, useForm } from '@inertiajs/react';
import GuestLayout from '@/components/layout/GuestLayout';
import InputError from '@/components/ui/InputError';
import InputLabel from '@/components/ui/InputLabel';
import PrimaryButton from '@/components/ui/PrimaryButton';
import TextInput from '@/components/ui/TextInput';

function ConfirmPasswordPage({ status }) {
    const { data, setData, post, processing, errors } = useForm({ password: '' });

    const submit = (event) => {
        event.preventDefault();
        post(route('password.confirm'));
    };

    return (
        <>
            <Head title="Confirm password" />
            <div className="space-y-5 sm:space-y-6 md:space-y-7 lg:space-y-8">
                <header>
                    <h1 className="text-2xl font-bold text-plum-950">Confirm your password</h1>
                    <p className="mt-2 text-sm text-mauve-700">
                        This is a secure area. Please confirm your password before continuing.
                    </p>
                </header>

                {status && (
                    <div role="status" className="rounded-xl border border-plum-200 bg-plum-50 p-3 text-sm text-plum-900">
                        {status}
                    </div>
                )}

                <form onSubmit={submit} className="space-y-5 sm:space-y-6 md:space-y-6 lg:space-y-7">
                    <div>
                        <InputLabel htmlFor="password" value="Password" />
                        <TextInput
                            id="password"
                            name="password"
                            type="password"
                            value={data.password}
                            onChange={(event) => setData('password', event.target.value)}
                            autoComplete="current-password"
                            autoFocus
                            required
                            aria-invalid={Boolean(errors.password)}
                            aria-describedby={errors.password ? 'password-error' : undefined}
                        />
                        {errors.password && (
                            <div id="password-error">
                                <InputError message={errors.password} className="mt-1" />
                            </div>
                        )}
                    </div>

                    <PrimaryButton type="submit" className="w-full" disabled={processing} loading={processing}>
                        {processing ? 'Confirming...' : 'Confirm password'}
                    </PrimaryButton>
                </form>

                <p className="text-center text-sm text-mauve-700">
                    <Link href={route('login')} className="rounded font-medium text-plum-800 underline-offset-4 hover:text-plum-950 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum-700 focus-visible:ring-offset-2">
                        Back to log in
                    </Link>
                </p>
            </div>
        </>
    );
}

ConfirmPasswordPage.layout = (page) => <GuestLayout>{page}</GuestLayout>;

export default ConfirmPasswordPage;
