export function Loader({ text = 'Cargando…' }: { text?: string }) {
  return (
    <div className="loader">
      <span className="spinner" /> {text}
    </div>
  );
}

export function ErrorBox({ message }: { message: string | null }) {
  if (!message) return null;
  return <div className="error-box">{message}</div>;
}
