import { login } from "@/app/login/actions";

const inputCls =
  "w-full rounded-md border border-line bg-paper-raised px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-6">
      <div className="w-full max-w-sm rounded-lg border border-line bg-paper-raised p-6 shadow-sm">
        <span className="font-mono text-xs uppercase tracking-wider text-accent">ReclutAI</span>
        <h1 className="mt-1 text-lg font-semibold text-ink">Ingresar</h1>
        <p className="mt-1 text-sm text-ink-soft">Acceso interno — uso exclusivo del equipo.</p>

        <form action={login} className="mt-5 flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink">Usuario</span>
            <input name="username" autoFocus required className={inputCls} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink">Contraseña</span>
            <input name="password" type="password" required className={inputCls} />
          </label>

          {error && (
            <p className="text-sm text-critical">Usuario o contraseña incorrectos.</p>
          )}

          <button
            type="submit"
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-strong"
          >
            Ingresar
          </button>
        </form>
      </div>
    </div>
  );
}
