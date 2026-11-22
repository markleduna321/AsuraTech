export default function InputLabel({ htmlFor, value, className = '' }) {
    return (
        <label htmlFor={htmlFor} className={`block text-sm font-medium text-plum-900 ${className}`}>
            {value}
        </label>
    );
}
