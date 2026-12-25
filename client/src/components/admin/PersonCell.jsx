export default function PersonCell({ name, email }) {
  return (
    <>
      <span className="block font-semibold">{name}</span>
      <span className="block break-all text-text-muted">{email}</span>
    </>
  );
}
