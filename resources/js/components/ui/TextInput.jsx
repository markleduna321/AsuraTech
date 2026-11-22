export default function TextInput({ id, className = '', type = 'text', value, onChange, ...props }) {
    return (
        <input
            id={id}
            type={type}
            value={value}
            onChange={onChange}
            className={`w-full rounded-md border border-mauve-300 bg-white px-3 py-2 text-plum-950 placeholder:text-mauve-500 focus-visible:border-plum-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white ${className}`}
            {...props}
        />
    );
}
