const VARIANT_CLASSES = {
    primary: 'bg-plum-900 text-mist hover:bg-plum-800',
    secondary: 'border border-mauve-300 bg-white text-plum-900 hover:bg-mauve-50',
    ghost: 'bg-transparent text-plum-900 hover:bg-mauve-100',
    danger: 'bg-red-600 text-white hover:bg-red-700',
};

const SIZE_CLASSES = {
    sm: 'px-2 py-1 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-4 py-3 text-base',
};

export default function Button({
    variant = 'primary',
    size = 'md',
    children,
    className = '',
    loading = false,
    disabled = false,
    ...props
}) {
    const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
    const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;
    const isDisabled = disabled || loading;

    const spinnerColor = variant === 'primary' || variant === 'danger' ? 'border-white' : 'border-plum-700';

    return (
        <button
            {...props}
            disabled={isDisabled}
            className={`inline-flex items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:opacity-50 ${variantClass} ${sizeClass} ${className}`}
        >
            {loading && (
                <span className={`mr-2 h-4 w-4 animate-spin rounded-full border-2 ${spinnerColor} border-t-transparent motion-reduce:animate-none`} />
            )}

            <span>{children}</span>
        </button>
    );
}
