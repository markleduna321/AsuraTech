import { Head, Link, useForm } from '@inertiajs/react';
import GuestLayout from '@/components/layout/GuestLayout';
import InputError from '@/components/ui/InputError';
import InputLabel from '@/components/ui/InputLabel';
import PrimaryButton from '@/components/ui/PrimaryButton';
import TextInput from '@/components/ui/TextInput';

function RegisterPage() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (event) => {
        event.preventDefault();
        post(route('register'));
    };

    return (
        <>
            <Head title="Register" />
            <div className="space-y-5 sm:space-y-6 md:space-y-7 lg:space-y-8">
                <header>
                    <h1 className="text-2xl font-bold text-plum-950">Create an account</h1>
                    <p className="mt-2 text-sm text-mauve-700">
                        Enter your details to get started.
                    </p>
                </header>

                <form onSubmit={submit} className="space-y-5 sm:space-y-6 md:space-y-6 lg:space-y-7">
                    <div>
                        <InputLabel htmlFor="name" value="Name" />
                        <TextInput
                            id="name"
                            name="name"
                            value={data.name}
                            onChange={(event) => setData('name', event.target.value)}
                            autoComplete="name"
                            required
                            aria-invalid={Boolean(errors.name)}
                            aria-describedby={errors.name ? 'name-error' : undefined}
                        />
                        {errors.name && (
                            <div id="name-error">
                                <InputError message={errors.name} className="mt-1" />
                            </div>
                        )}
                    </div>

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

                    <div>
                        <InputLabel htmlFor="password" value="Password" />
                        <TextInput
                            id="password"
                            name="password"
                            type="password"
                            value={data.password}
                            onChange={(event) => setData('password', event.target.value)}
                            autoComplete="new-password"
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

                    <div>
                        <InputLabel htmlFor="password_confirmation" value="Confirm password" />
                        <TextInput
                            id="password_confirmation"
                            name="password_confirmation"
                            type="password"
                            value={data.password_confirmation}
                            onChange={(event) => setData('password_confirmation', event.target.value)}
                            autoComplete="new-password"
                            required
                            aria-invalid={Boolean(errors.password_confirmation)}
                            aria-describedby={errors.password_confirmation ? 'password-confirmation-error' : undefined}
                        />
                        {errors.password_confirmation && (
                            <div id="password-confirmation-error">
                                <InputError message={errors.password_confirmation} className="mt-1" />
                            </div>
                        )}
                    </div>

                    <PrimaryButton type="submit" className="w-full" disabled={processing} loading={processing}>
                        {processing ? 'Creating account...' : 'Create account'}
                    </PrimaryButton>
                </form>

                <p className="text-center text-sm text-mauve-700">
                    Already registered?{' '}
                    <Link href={route('login')} className="rounded font-medium text-plum-800 underline-offset-4 hover:text-plum-950 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum-700 focus-visible:ring-offset-2">
                        Log in
                    </Link>
                </p>
            </div>
        </>
    );
}

RegisterPage.layout = (page) => <GuestLayout>{page}</GuestLayout>;

export default RegisterPage;
