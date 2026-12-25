export default function FormError({ message }) {
  if (!message) return null;
  return (
    <p role="alert" className="mb-4 rounded-lg bg-danger-light p-3 text-sm text-danger">
      {message}
    </p>
  );
}
