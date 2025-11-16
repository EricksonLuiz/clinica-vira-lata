/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate,
} from "react-router-dom";
import "./index.css";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

const URL_API: string =
  import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000/api";

// loading simples
const CtxLoading = createContext<any>(null);
const useLoading = () => useContext(CtxLoading);

async function chamarApi(caminho: string, init: RequestInit = {}) {
  const token = localStorage.getItem("token");
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  headers.set("Accept", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const res = await fetch(`${URL_API}${caminho}`, { ...init, headers });
  const ct = res.headers.get("content-type") || "";
  if (!res.ok) {
    try {
      if (ct.includes("application/json")) {
        const data = await res.json();
        throw new Error(data?.message || res.statusText);
      }
      const txt = await res.text();
      throw new Error(txt || res.statusText);
    } catch (e) {
      if (e instanceof Error) throw e;
      throw new Error(res.statusText);
    }
  }
  return ct.includes("application/json") ? res.json() : res.text();
}

const CtxAutenticacao = createContext<any>(null);
const useAutenticacao = () => useContext(CtxAutenticacao);

// Toasts
type ToastTipo = "success" | "info" | "warning" | "error";
type Toast = {
  id: number;
  tipo: ToastTipo;
  mensagem: string;
  duracao?: number;
};
type ConfirmOpts = {
  titulo?: string;
  mensagem: string;
  ok?: string;
  cancelar?: string;
};
const CtxNotificacao = createContext<any>(null);
const useNotificacao = () => useContext(CtxNotificacao);

function ProvedorNotificacao({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [confirmState, setConfirmState] = useState<any>(null);
  const [alertState, setAlertState] = useState<any>(null);

  const push = useCallback(
    (tipo: ToastTipo, mensagem: string, duracao?: number) => {
      const defaultMs = tipo === "warning" || tipo === "error" ? 3500 : 1500;
      const dur = duracao ?? defaultMs;
      const id = Date.now() + Math.random();
      const novo = { id, tipo, mensagem, duracao: dur };
      setToasts((t) => [...t, novo]);
      window.setTimeout(() => {
        setToasts((t) => t.filter((x) => x.id !== id));
      }, dur);
    },
    []
  );

  const toast = {
    success: (m: string, d?: number) => push("success", m, d),
    info: (m: string, d?: number) => push("info", m, d),
    warning: (m: string, d?: number) => push("warning", m, d),
    error: (m: string, d?: number) => push("error", m, d),
  };

  const confirmar = (opts: ConfirmOpts): Promise<boolean> =>
    new Promise((resolve) => setConfirmState({ ...opts, resolve }));

  const fecharConfirm = () => setConfirmState(null);

  // Modal centralizado
  const alerta = (opts: {
    titulo?: string;
    mensagem: string;
    ok?: string;
    tipo?: ToastTipo;
  }): Promise<void> =>
    new Promise((resolve) => setAlertState({ ...opts, resolve }));
  const fecharAlerta = () => setAlertState(null);

  const value = { toast, confirmar, alerta };

  const corToast = (tipo: ToastTipo) => {
    switch (tipo) {
      case "success":
        return "bg-emerald-600";
      case "info":
        return "bg-blue-600";
      case "warning":
        return "bg-amber-600";
      case "error":
        return "bg-red-600";
      default:
        return "bg-gray-700";
    }
  };

  return (
    <CtxNotificacao.Provider value={value}>
      {children}
      {toasts.length > 0 && (
        <div className="fixed inset-0 z-[95] bg-black/40 backdrop-blur-sm" />
      )}
      <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none">
        <div className="space-y-2 w-[min(90vw,480px)]">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`pointer-events-auto text-white shadow rounded px-4 py-3 text-center ${corToast(
                t.tipo
              )}`}
            >
              {t.mensagem}
            </div>
          ))}
        </div>
      </div>
      {confirmState && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => {
              confirmState.resolve(false);
              fecharConfirm();
            }}
          />
          <div className="relative bg-white rounded shadow-xl max-w-md w-[95%] p-5">
            <h3 className="text-lg font-semibold mb-2">
              {confirmState.titulo || "Confirmar ação"}
            </h3>
            <p className="text-gray-700 mb-4">{confirmState.mensagem}</p>
            <div className="flex justify-end gap-2">
              <button
                className="px-3 py-2 rounded border"
                onClick={() => {
                  confirmState.resolve(false);
                  fecharConfirm();
                }}
              >
                {confirmState.cancelar || "Cancelar"}
              </button>
              <button
                className="px-3 py-2 rounded bg-brand-green text-white"
                onClick={() => {
                  confirmState.resolve(true);
                  fecharConfirm();
                }}
              >
                {confirmState.ok || "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}
      {alertState && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => {
              alertState.resolve();
              fecharAlerta();
            }}
          />
          <div className="relative bg-white rounded shadow-xl max-w-md w-[95%] p-5">
            <h3 className="text-lg font-semibold mb-2">
              {alertState.titulo || "Aviso"}
            </h3>
            <p className="text-gray-700 mb-4">{alertState.mensagem}</p>
            <div className="flex justify-end">
              <button
                className="px-3 py-2 rounded bg-brand-green text-white"
                onClick={() => {
                  alertState.resolve();
                  fecharAlerta();
                }}
              >
                {alertState.ok || "OK"}
              </button>
            </div>
          </div>
        </div>
      )}
    </CtxNotificacao.Provider>
  );
}

// Ícone de lixeira
function TrashIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  );
}

// Ícone de edição (lápis)
function EditIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
    </svg>
  );
}

function ProvedorAutenticacao({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<any>(null);
  const { incrementar, decrementar } = useLoading() || {};
  const { toast } = useNotificacao() || { toast: null };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    incrementar();
    chamarApi("/auth/me")
      .then(setUsuario)
      .catch(() => localStorage.removeItem("token"))
      .finally(() => decrementar());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = {
    user: usuario,
    async login(email: string, password: string) {
      incrementar();
      try {
        const data = await chamarApi("/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        });
        localStorage.setItem("token", data.token);
        setUsuario(data.user);
        toast?.success("Bem-vindo!");
      } finally {
        decrementar();
      }
    },
    async logout() {
      incrementar();
      try {
        await chamarApi("/auth/logout", { method: "POST" });
      }finally {
        decrementar();
      }
      localStorage.removeItem("token");
      setUsuario(null);
      toast?.info("Sessão encerrada.");
    },
  };

  return (
    <CtxAutenticacao.Provider value={value}>
      {children}
    </CtxAutenticacao.Provider>
  );
}

function RotaPrivada({ children }: { children: any }) {
  const { user } = useAutenticacao();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function LayoutBasico({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAutenticacao();
  const navigate = useNavigate();
  const { ativo } = useLoading() || { ativo: 0 };
  const sair = async () => {
    await logout();
    navigate("/login");
  };
  return (
    <div className="min-h-screen bg-gray-50">
      <header>
        <section className="rounded-lg overflow-hidden mb-4">
          <div className="bg-brand-pink/80">
            <div className="max-w-6xl mx-auto px-4 py-6 flex items-center gap-6 justify-between">
              <div className="d-flex items-center gap-4">

                <h2 className="text-2xl font-bold text-brand-green">
                  <span className="text-brand-orange">Clínica Vira</span>-Lata
                </h2>
                <p className="text-brand-green">
                  Cães, gatos, aves e mais — cuidado com carinho.
                </p>
              </div>
              {user ? (
                <button className="btn" onClick={sair}>
                  Sair
                </button>
              ) : (
                <Link to="/login" className="btn">
                  Entrar
                </Link>
              )}
            </div>
          </div>
          <div className="h-2 bg-brand-green"></div>
        </section>
        <div className="bg-brand-green">
          <nav className="max-w-6xl mx-auto px-4 py-2 text-white flex gap-4">
            <Link to="/" className="hover:underline">
              Home
            </Link>
            {user && (
              <>
                <Link
                  to="/dashboard"
                  className="hover:underline bg-brand-orange -my-2 px-3 py-2 rounded"
                >
                  Dashboard
                </Link>
                <Link to="/pets" className="hover:underline">
                  Pets
                </Link>
                <Link to="/services" className="hover:underline">
                  Serviços
                </Link>
                <Link to="/appointments" className="hover:underline">
                  Agendamentos
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-6 relative">
        {children}
        {ativo > 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70 backdrop-blur-sm z-50">
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-4 border-brand-green border-t-transparent rounded-full animate-spin" />
              <span className="text-brand-green font-semibold">
                Carregando...
              </span>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function PaginaLogin() {
  const { login, user } = useAutenticacao();
  const { toast } = useNotificacao() || { toast: null };
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@clinica.test");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState<string | null>(null);
  if (user) return <Navigate to="/" replace />;
  return (
    <div className="max-w-md mx-auto card">
      <h2 className="text-xl mb-4">Entrar</h2>
      {error && <div className="text-red-600 mb-2">{error}</div>}
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setError(null);
          try {
            await login(email, password);
            navigate("/");
          } catch (err) {
            const msg =
              err instanceof Error ? err.message : "Erro ao autenticar";
            setError(msg);
            toast?.error(msg);
          }
        }}
      >
        <div className="mb-2">
          <label className="block text-sm">Email</label>
          <input
            className="w-full border rounded px-3 py-2"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="mb-4">
          <label className="block text-sm">Senha</label>
          <input
            type="password"
            className="w-full border rounded px-3 py-2"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <button className="btn" type="submit">
          Entrar
        </button>
      </form>
    </div>
  );
}

function Painel() {
  const { incrementar, decrementar } = useLoading() || {};
  const [hoje, setHoje] = useState<any[]>([]);
  const [proximosSemana, setProximosSemana] = useState<any[]>([]);
  const [totais, setTotais] = useState<{ pets: number; services: number }>({
    pets: 0,
    services: 0,
  });
  const toLocalISODate = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };
  const hojeISO = toLocalISODate(new Date());

  useEffect(() => {
    if (incrementar) incrementar();
     // aplica 7 dias para usar no dashboards
    const dias: string[] = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() + i);
      return toLocalISODate(d);
    });

    Promise.all([
      ...dias.map((d) =>
        chamarApi(`/appointments?date=${d}`).then(
          (r) => (Array.isArray(r) ? r : r.data) as any[]
        )
      ),
      chamarApi("/pets"),
      chamarApi("/services"),
    ])
      .then((results) => {
        const pets = results[results.length - 2];
        const servs = results[results.length - 1];
        const listas = results.slice(0, -2) as any[][];
        const todos = ([] as any[]).concat(...listas);
        const listaHoje = todos.filter(
          (a) => toLocalISODate(new Date(a.starts_at)) === hojeISO
        );
        setHoje(listaHoje);
        const agora = new Date();
        const prox = todos
          .filter((a) => new Date(a.starts_at) >= agora)
          .sort(
            (a, b) =>
              new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime()
          )
          .slice(0, 5);
        setProximosSemana(prox);
        setTotais({
          pets:
            pets && typeof pets === "object" && "total" in pets
              ? (pets as any).total
              : Array.isArray(pets)
              ? pets.length
              : (pets as any)?.data?.length ?? 0,
          services:
            servs && typeof servs === "object" && "total" in servs
              ? (servs as any).total
              : Array.isArray(servs)
              ? servs.length
              : (servs as any)?.data?.length ?? 0,
        });
      })
      .finally(() => {
        if (decrementar) decrementar();
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const agora = new Date();
  const proximosHoje = [...hoje]
    .filter((a) => new Date(a.starts_at) >= agora)
    .sort(
      (a, b) =>
        new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime()
    )
    .slice(0, 5);

  return (
    <div className="card">
      <h2 className="text-xl mb-2">Dashboard</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="card">
        <h3 className="font-semibold mb-2">Hoje</h3>
        <table className="min-w-full border border-gray-200 bg-white rounded">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="px-3 py-2 text-sm font-semibold text-gray-700 border-b">Horário</th>
              <th className="px-3 py-2 text-sm font-semibold text-gray-700 border-b">Pet</th>
              <th className="px-3 py-2 text-sm font-semibold text-gray-700 border-b">Serviço</th>
            </tr>
          </thead>
          <tbody>
            {hoje.length === 0 && (
              <tr>
                <td className="px-3 py-2 text-sm text-gray-500 border-b" colSpan={3}>Sem agendamentos hoje</td>
              </tr>
            )}
            {hoje
              .sort((a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime())
              .map((a) => (
                <tr key={a.id} className="hover:bg-gray-50">
                  <td className="px-3 py-2 text-sm text-gray-800 border-b">
                    {new Date(a.starts_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="px-3 py-2 text-sm text-gray-600 border-b">{a.pet?.name || '—'}</td>
                  <td className="px-3 py-2 text-sm text-gray-600 border-b">{a.service?.name || '—'}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3 className="font-semibold mb-2">Próximos de hoje</h3>
        <table className="min-w-full border border-gray-200 bg-white rounded">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="px-3 py-2 text-sm font-semibold text-gray-700 border-b">Horário</th>
              <th className="px-3 py-2 text-sm font-semibold text-gray-700 border-b">Pet</th>
              <th className="px-3 py-2 text-sm font-semibold text-gray-700 border-b">Serviço</th>
            </tr>
          </thead>
          <tbody>
            {proximosHoje.length === 0 && (
              <tr>
                <td className="px-3 py-2 text-sm text-gray-500 border-b" colSpan={3}>Sem próximos horários</td>
              </tr>
            )}
            {proximosHoje.map((a) => (
              <tr key={a.id} className="hover:bg-gray-50">
                <td className="px-3 py-2 text-sm text-gray-800 border-b">
                  {new Date(a.starts_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </td>
                <td className="px-3 py-2 text-sm text-gray-600 border-b">{a.pet?.name || '—'}</td>
                <td className="px-3 py-2 text-sm text-gray-600 border-b">{a.service?.name || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3 className="font-semibold mb-2">Indicadores</h3>
        <table className="min-w-full border border-gray-200 bg-white rounded">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="px-3 py-2 text-sm font-semibold text-gray-700 border-b w-2/3">Indicador</th>
              <th className="px-3 py-2 text-sm font-semibold text-gray-700 border-b">Valor</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="px-3 py-2 text-sm text-gray-800 border-b">Total de Pets</td>
              <td className="px-3 py-2 text-sm text-gray-700 border-b">{totais.pets}</td>
            </tr>
            <tr>
              <td className="px-3 py-2 text-sm text-gray-800 border-b">Total de Serviços</td>
              <td className="px-3 py-2 text-sm text-gray-700 border-b">{totais.services}</td>
            </tr>
          </tbody>
        </table>
      </div>

  <div className="card md:col-span-3">
        <h3 className="font-semibold mb-2">Próximos 7 dias</h3>
        <table className="min-w-full border border-gray-200 bg-white rounded">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="px-3 py-2 text-sm font-semibold text-gray-700 border-b">Data/Hora</th>
              <th className="px-3 py-2 text-sm font-semibold text-gray-700 border-b">Pet</th>
              <th className="px-3 py-2 text-sm font-semibold text-gray-700 border-b">Serviço</th>
            </tr>
          </thead>
          <tbody>
            {proximosSemana.length === 0 && (
              <tr>
                <td className="px-3 py-2 text-sm text-gray-500 border-b" colSpan={3}>Sem compromissos nos próximos dias</td>
              </tr>
            )}
            {proximosSemana.map((a) => (
              <tr key={a.id} className="hover:bg-gray-50">
                <td className="px-3 py-2 text-sm text-gray-800 border-b">
                  {new Date(a.starts_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                </td>
                <td className="px-3 py-2 text-sm text-gray-600 border-b">{a.pet?.name || '—'}</td>
                <td className="px-3 py-2 text-sm text-gray-600 border-b">{a.service?.name || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </div>
    </div>
  );
}

function HomePage() {
  return (
    <div>
      <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        {[
          {
            label: "Cães",
            color: "bg-brand-green",
            imagem:
              "http://viralata.vet.br/wp-content/uploads/2016/08/landscape-1457107485-gettyimages-512366437.jpg",
          },
          {
            label: "Gatos",
            color: "bg-brand-orange",
            imagem:
              "http://viralata.vet.br/wp-content/uploads/2024/09/gato-tigrado.png",
          },
          {
            label: "Aves",
            color: "bg-blue-700",
            imagem:
              "http://viralata.vet.br/wp-content/uploads/2024/09/53785664477_b38e7516f8_q.jpg",
          },
          {
            label: "Coelhos",
            color: "bg-pink-400",
            imagem:
              "http://viralata.vet.br/wp-content/uploads/2024/09/53785664397_43a8b0e88c_q.jpg",
          },
          {
            label: "Rural",
            color: "bg-teal-700",
            imagem:
              "http://viralata.vet.br/wp-content/uploads/2021/05/DSC00246.jpg",
          },
        ].map((c) => (
          <div key={c.label} className="card p-0 overflow-hidden">
            <div
              className="h-44 bg-gray-200"
              style={{
                backgroundImage: `url(${c.imagem})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            />
            <div
              className={`${c.color} text-white text-center py-2 font-semibold`}
            >
              {c.label}
            </div>
          </div>
        ))}
      </section>
      <section className="mt-6">
        <div className="bg-white text-gray-800 p-6 rounded-lg border border-brand-green/30 mb-6">
          <h2 className="text-2xl font-bold mb-3 text-brand-green">
            Sobre o projeto
          </h2>
          <p className="text-sm text-gray-600 mb-5">
            Sistema simples para gerenciar agendamentos de uma clínica
            veterinária.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold mb-2">Backend</h3>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Laravel 9 com autenticação via token (Sanctum)</li>
                <li>
                  Entidades principais: Users, Pets, Services e Appointments
                </li>
                <li>
                  Lista e cria dados com filtros simples (Agendamentos por dia)
                </li>
                <li>Evita agendamento duplicado em horários já marcados</li>
                <li>
                  Duração do serviço é obrigatória e usada para calcular o fim
                </li>
                <li>
                  Espécies permitidas: Canino, Felino, Marinho, Roedor e Rural
                </li>
                <li>Não deixa apagar Pet nem Serviço se tiver agendamento</li>
                <li>Horários salvos em UTC</li>
                <li>
                  Swagger disponível em <code>localhost:8000/api/documentation</code>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Frontend</h3>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>React + Vite + Tailwind</li>
                <li>Páginas: Home, Dashboard, Pets, Serviços e Agendamentos</li>
                <li>Tabelas simples para organizar os dados</li>
                <li>Seleção de espécie ao criar pet</li>
                <li>Toasts e modais de confirmação e aviso</li>
                <li>Formulário de agendamento com dia e hora</li>
              </ul>
            </div>
          </div>
          <div className="mt-6 grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold mb-2">Regra de Negócio</h3>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Não permite agendamento para horários já marcados</li>
                <li>
                  Duração do atendimento é obrigatória e usada para calcular o
                  fim
                </li>
                <li>Proteção de exclusão quando há agendamentos</li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Como testar rápido</h3>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>
                  Faça login em <code>/auth/login</code> e pegue o token
                </li>
                <li>
                  Envie <code>Authorization: Bearer &lt;token&gt;</code> nas
                  requisições
                </li>
                <li>
                  Crie um Pet em <code>/pets</code> (name + species)
                </li>
                <li>
                  Crie um Serviço em <code>/services</code> informando{" "}
                  <code>name</code> e <code>duration_minutes</code>
                </li>
                <li>
                  Crie um agendamento em <code>/appointments</code> com{" "}
                  <code>starts_at</code> (com timezone)
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="bg-brand-green text-white p-6 rounded-lg">
          <h2 className="text-2xl font-bold mb-3">
            Teste Técnico - Desenvolvedor Fullstack
          </h2>
          <h3 className="text-lg font-semibold mb-1">
            Desafio: Sistema de Reservas
          </h3>
          <p className="mb-4">
            Desenvolva uma aplicação web para um sistema de reservas (você
            decide o contexto: salas de reunião, consultas médicas, quadras
            esportivas, etc.). A escolha do contexto faz parte da avaliação.
          </p>

          <h3 className="text-lg font-semibold mb-2">Requisitos Técnicos</h3>
          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <div>
              <h4 className="font-semibold">Backend</h4>
              <ul className="list-disc list-inside space-y-1">
                <li>
                  <span className="font-semibold">Banco de dados:</span>{" "}
                  PostgreSQL ou MongoDB (justifique sua escolha)
                </li>
                <li>
                  <span className="font-semibold">Stack:</span>{" "}
                  Node.js/NestJS/Next.js ou PHP Laravel
                </li>
                <li>Implementar uma API RESTful completa</li>
                <li>Autenticação (método à sua escolha)</li>
                <li>Deve haver pelo menos 3 entidades relacionadas</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold">Frontend</h4>
              <ul className="list-disc list-inside space-y-1">
                <li>React.js ou Vue.js</li>
                <li>Interface para gerenciar as reservas</li>
                <li>Dashboard com visualização adequada ao contexto</li>
              </ul>
            </div>
          </div>

          <h3 className="text-lg font-semibold mb-2">
            Funcionalidades Mínimas
          </h3>
          <ol className="list-decimal list-inside space-y-1 mb-4">
            <li>Sistema de usuários com autenticação</li>
            <li>CRUD completo de pelo menos 2 recursos principais</li>
            <li>Regra de negócio que evite horarioEmUsos</li>
            <li>Listagem com pelo menos 1 filtro</li>
            <li>Uma funcionalidade diferencial definida por você</li>
          </ol>

          <h3 className="text-lg font-semibold mb-2">Entrega</h3>
          <ol className="list-decimal list-inside space-y-1 mb-2">
            <li>
              <span className="font-semibold">Repositório no GitHub</span> com
              código fonte
            </li>
            <li>
              <span className="font-semibold">README</span> com como rodar,
              decisões técnicas/arquitetura e justificativas
            </li>
            <li>
              <span className="font-semibold">Documentação da API</span>{" "}
              (Swagger/Postman/Insomnia, etc.)
            </li>
          </ol>
          <p className="mb-4">
            <span className="font-semibold">Prazo:</span> 5 dias
          </p>

          <h3 className="text-lg font-semibold mb-2">O que será avaliado</h3>
          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <div>
              <h4 className="font-semibold">Aspectos Técnicos</h4>
              <ul className="list-disc list-inside space-y-1">
                <li>Qualidade e organização do código</li>
                <li>Modelagem do banco de dados</li>
                <li>Arquitetura da aplicação</li>
                <li>Tratamento de erros</li>
                <li>Segurança da aplicação</li>
                <li>Performance e otimizações</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold">Aspectos de Solução</h4>
              <ul className="list-disc list-inside space-y-1">
                <li>Criatividade na solução</li>
                <li>Complexidade das regras de negócio</li>
                <li>Padrões de projeto utilizados</li>
                <li>Capacidade de tomar decisões técnicas</li>
                <li>Documentação e clareza</li>
                <li>Usabilidade da interface</li>
              </ul>
            </div>
          </div>

          <h3 className="text-lg font-semibold mb-2">
            Observações Importantes
          </h3>
          <ul className="list-disc list-inside space-y-1">
            <li>
              A simplicidade com qualidade vale mais que complexidade mal
              implementada
            </li>
            <li>Documente assumptions e decisões tomadas</li>
            <li>Se não conseguir implementar algo, explique como faria</li>
          </ul>
        </div>
      </section>
      <div className="text-sm text-gray-600 mt-6">
        Referência:{" "}
        <a
          className="text-brand-green underline"
          href="https://viralata.vet.br/"
          target="_blank"
        >
          viralata.vet.br
        </a>
      </div>
    </div>
  );
}


function PaginaPets() {
  const [items, setItems] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [species, setSpecies] = useState("");
  const { incrementar, decrementar } = useLoading() || {};
  const carregar = useCallback(() => {
    if (incrementar) incrementar();
    chamarApi("/pets")
      .then((r) => setItems(Array.isArray(r) ? r : r.data))
      .finally(() => {
        if (decrementar) decrementar();
      });
  }, [incrementar, decrementar]);
  useEffect(() => {
    carregar();
  }, [carregar]);
  const create = async () => {
    incrementar();
    try {
      await chamarApi("/pets", {
        method: "POST",
        body: JSON.stringify({ name, species }),
      });
      setName("");
      setSpecies("");
      await carregar();
    } finally {
      decrementar();
    }
  };
  const { toast, confirmar } = useNotificacao() || {
    toast: null,
    confirmar: null,
  };
  const remove = async (id: number) => {
    const ok = await confirmar?.({
      mensagem: "Tem certeza que deseja excluir este pet?",
    });
    if (!ok) return;
    incrementar();
    try {
      await chamarApi(`/pets/${id}`, { method: "DELETE" });
      await carregar();
      toast?.success("Pet excluído com sucesso.");
    } catch (e) {
      toast?.error(
        e instanceof Error ? e.message : "Não foi possível excluir o pet."
      );
    } finally {
      decrementar();
    }
  };
  return (
    <div className="card">
      <h2 className="text-xl mb-2">Pets</h2>
      <div className="mb-4 grid grid-cols-1 md:grid-cols-3 gap-2">
        <input
          className="border rounded px-3 py-2"
          placeholder="Nome"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <select
          className="border rounded px-3 py-2"
          value={species}
          onChange={(e) => setSpecies(e.target.value)}
        >
          <option value="">Selecione a Espécie</option>
          <option value="Canino">Canino</option>
          <option value="Felino">Felino</option>
          <option value="Marinho">Marinho</option>
          <option value="Roedor">Roedor</option>
          <option value="Rural">Rural</option>
        </select>
        <button
          className="btn"
          onClick={create}
          disabled={!name.trim() || !species}
        >
          Adicionar
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-200 bg-white rounded">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="px-3 py-2 text-sm font-semibold text-gray-700 border-b">
                Nome
              </th>
              <th className="px-3 py-2 text-sm font-semibold text-gray-700 border-b">
                Espécie
              </th>
              <th className="px-3 py-2 text-sm font-semibold text-gray-700 border-b w-20">
                Ações
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-3 py-2 text-sm text-gray-800 border-b">
                  {p.name}
                </td>
                <td className="px-3 py-2 text-sm text-gray-600 border-b">
                  {p.species || "—"}
                </td>
                <td className="px-3 py-2 text-sm border-b">
                  <button
                    className="inline-flex items-center justify-center w-8 h-8 rounded-md hover:bg-red-50 text-red-600 border border-red-200"
                    onClick={() => remove(p.id)}
                    aria-label="Excluir"
                    title="Excluir"
                  >
                    <TrashIcon className="w-4 h-4" />
                    <span className="sr-only">Excluir</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PaginaServicos() {
  const [items, setItems] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [duration, setDuration] = useState<string>("");
  const { incrementar, decrementar } = useLoading() || {};
  const { toast, confirmar } = useNotificacao() || {
    toast: null,
    confirmar: null,
  };
  const carregar = useCallback(() => {
    if (incrementar) incrementar();
    chamarApi("/services")
      .then((r) => setItems(Array.isArray(r) ? r : r.data))
      .finally(() => {
        if (decrementar) decrementar();
      });
  }, [incrementar, decrementar]);
  useEffect(() => {
    carregar();
  }, [carregar]);
  const create = async () => {
    incrementar();
    try {
      const duration_minutes = duration ? Number(duration) : undefined;
      await chamarApi("/services", {
        method: "POST",
        body: JSON.stringify({ name, duration_minutes }),
      });
      setName("");
      setDuration("");
      await carregar();
      toast?.success("Serviço criado com sucesso.");
    } catch (e) {
      const msg =
        e instanceof Error ? e.message : "Não foi possível criar o serviço.";
      toast?.error(msg);
    } finally {
      decrementar();
    }
  };
  const remove = async (id: number) => {
    const ok = await confirmar?.({
      mensagem: "Tem certeza que deseja excluir este serviço?",
    });
    if (!ok) return;
    incrementar();
    try {
      await chamarApi(`/services/${id}`, { method: "DELETE" });
      await carregar();
      toast?.success("Serviço excluído.");
    } catch (e) {
      const msg =
        e instanceof Error ? e.message : "Não foi possível excluir o serviço.";
      toast?.error(msg);
    } finally {
      decrementar();
    }
  };
  return (
    <div className="card">
      <h2 className="text-xl mb-2">Serviços</h2>
      <div className="mb-4 grid grid-cols-1 md:grid-cols-3 gap-2">
        <input
          className="border rounded px-3 py-2"
          placeholder="Nome"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="number"
          min={5}
          step={5}
          className="border rounded px-3 py-2"
          placeholder="Duração (min)"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
        />
        <button
          className="btn"
          onClick={create}
          disabled={!name.trim() || !duration || Number(duration) < 5}
        >
          Adicionar
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-200 bg-white rounded">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="px-3 py-2 text-sm font-semibold text-gray-700 border-b">
                Nome
              </th>
              <th className="px-3 py-2 text-sm font-semibold text-gray-700 border-b">
                Duração (min)
              </th>
              <th className="px-3 py-2 text-sm font-semibold text-gray-700 border-b w-20">
                Ações
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((s) => (
              <tr key={s.id} className="hover:bg-gray-50">
                <td className="px-3 py-2 text-sm text-gray-800 border-b">
                  {s.name}
                </td>
                <td className="px-3 py-2 text-sm text-gray-600 border-b">
                  {typeof s.duration_minutes === "number"
                    ? s.duration_minutes
                    : "—"}
                </td>
                <td className="px-3 py-2 text-sm border-b">
                  <button
                    className="inline-flex items-center justify-center w-8 h-8 rounded-md hover:bg-red-50 text-red-600 border border-red-200"
                    onClick={() => remove(s.id)}
                    aria-label="Excluir"
                    title="Excluir"
                  >
                    <TrashIcon className="w-4 h-4" />
                    <span className="sr-only">Excluir</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PaginaAgendamentos() {
  const [items, setItems] = useState<any[]>([]);
  const [date, setDate] = useState<string>("");
  const [pets, setPets] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [petId, setPetId] = useState<string>("");
  const [serviceId, setServiceId] = useState<string>("");
  const [dia, setDia] = useState<string>("");
  const [horaInicio, setHoraInicio] = useState<string>("");
  // edição
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDia, setEditDia] = useState<string>("");
  const [editHoraInicio, setEditHoraInicio] = useState<string>("");
  const { incrementar, decrementar } = useLoading() || {};
  const { toast, confirmar } = useNotificacao() || {
    toast: null,
    confirmar: null,
  };
  // data mínima local (YYYY-MM-DD)
  const hojeISO = (() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  })();

  useEffect(() => {
    incrementar();
    chamarApi(`/appointments${date ? `?date=${date}` : ""}`)
      .then((r) => setItems(Array.isArray(r) ? r : r.data))
      .finally(() => decrementar());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date]);
  useEffect(() => {
    incrementar();
    Promise.all([
      chamarApi("/pets").then((r) => setPets(Array.isArray(r) ? r : r.data)),
      chamarApi("/services").then((r) =>
        setServices(Array.isArray(r) ? r : r.data)
      ),
    ]).finally(() => decrementar());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // quando mudar o filtro de listagem, preencher o dia do formulário
  useEffect(() => {
    if (date) setDia(date);
  }, [date]);

  // Formato 2025-11-25T12:15:00-03:00
  const montarISOComOffset = (dataISO: string, hora: string) => {
    const [yyyy, mm, dd] = dataISO.split("-").map(Number);
    const [hh, mi] = hora.split(":").map(Number);
    const d = new Date(yyyy, (mm || 1) - 1, dd || 1, hh || 0, mi || 0, 0);
    const off = d.getTimezoneOffset(); // minutos
    const sinal = off > 0 ? "-" : "+";
    const abs = Math.abs(off);
    const oh = String(Math.floor(abs / 60)).padStart(2, "0");
    const om = String(abs % 60).padStart(2, "0");
    const hhS = String(hh || 0).padStart(2, "0");
    const miS = String(mi || 0).padStart(2, "0");
    return `${yyyy}-${String(mm).padStart(2, "0")}-${String(dd).padStart(
      2,
      "0"
    )}T${hhS}:${miS}:00${sinal}${oh}:${om}`;
  };

  // helpers locais
  const toLocalDate = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };
  const toLocalTimeHHMM = (d: Date) => {
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  };

  const startEdit = (a: any) => {
    setEditingId(a.id);
    const dt = new Date(a.starts_at);
    setEditDia(toLocalDate(dt));
    setEditHoraInicio(toLocalTimeHHMM(dt));
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditDia("");
    setEditHoraInicio("");
  };

  const saveEdit = async () => {
    if (!editingId) return;
    if (!editDia || !editHoraInicio) {
      toast?.warning("Informe o dia e a hora de início.");
      return;
    }
    const atual = items.find((x) => x.id === editingId);
    const durMin = Number(atual?.service?.duration_minutes ?? 0);
    if (!(durMin > 0)) {
      toast?.warning("Serviço do agendamento sem duração definida.");
      return;
    }
    const startsAtStr = montarISOComOffset(editDia, editHoraInicio);
    const startMs = new Date(startsAtStr).getTime();
    const endMs = startMs + durMin * 60_000;
    if (startMs < Date.now()) {
      toast?.warning("Não é possível reagendar no passado.");
      return;
    }
    try {
      const listaDia = await chamarApi(`/appointments?date=${editDia}`).then((r) =>
        Array.isArray(r) ? r : r.data
      );
      const conflito = (listaDia as any[]).some((a: any) => {
        if (Number(a.id) === Number(editingId)) return false;
        const aStart = new Date(a.starts_at).getTime();
        const aEnd = a.ends_at
          ? new Date(a.ends_at).getTime()
          : a.service && Number(a.service.duration_minutes) > 0
          ? aStart + Number(a.service.duration_minutes) * 60_000
          : aStart + 30 * 60_000;
        return startMs < aEnd && endMs > aStart;
      });
      if (conflito) {
        toast?.warning("Já existe agenda para esse horário!");
        return;
      }
    } catch {
      // backend validará em caso de erro
    }
    if (incrementar) incrementar();
    try {
      await chamarApi(`/appointments/${editingId}`, {
        method: "PUT",
        body: JSON.stringify({ starts_at: startsAtStr }),
      });
      toast?.success("Agendamento atualizado.");
      cancelEdit();
      const r = await chamarApi(`/appointments${date ? `?date=${date}` : ""}`);
      setItems(Array.isArray(r) ? r : r.data);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Não foi possível atualizar.";
      toast?.error(msg, 3500);
    } finally {
      if (decrementar) decrementar();
    }
  };

  const create = async () => {
    if (!dia || !horaInicio) {
  const msg = "Informe o dia e a hora de início.";
  toast?.warning(msg);
      return;
    }
    // horarioEmUso no cliente usando a duração do serviço
    const svc = services.find((s) => String(s.id) === serviceId);
    if (!svc || !(Number(svc.duration_minutes) > 0)) {
      const msg =
        "Serviço sem duração definida. Cadastre com duração para agendar.";
      toast?.warning(msg);
      return;
    }
    const durMin = Number(svc.duration_minutes);
    const startsAtStr = montarISOComOffset(dia, horaInicio);
    const startMs = new Date(startsAtStr).getTime();
    const endMs = startMs + durMin * 60_000;
    try {
      const listaDia = await chamarApi(`/appointments?date=${dia}`).then((r) =>
        Array.isArray(r) ? r : r.data
      );
      const horarioEmUso = (listaDia as any[]).some((a: any) => {
        const aStart = new Date(a.starts_at).getTime();
        const aEnd = a.ends_at
          ? new Date(a.ends_at).getTime()
          : a.service && Number(a.service.duration_minutes) > 0
          ? aStart + Number(a.service.duration_minutes) * 60_000
          : aStart + 30 * 60_000;
        return startMs < aEnd && endMs > aStart;
      });
      if (horarioEmUso) {
        const msg = "Já existe agenda para esse horário!";
        toast?.warning(msg);
        return;
      }
    } catch {
      /* se falhar segue pro backend validar */
    }
    const payload: Record<string, unknown> = {
      pet_id: petId ? Number(petId) : undefined,
      service_id: serviceId ? Number(serviceId) : undefined,
      starts_at: startsAtStr,
    };
    if (new Date(payload.starts_at as string).getTime() < Date.now()) {
      const msg = "Não é possível agendar no passado.";
      toast?.warning(msg);
      return;
    }
    if (incrementar) incrementar();
    try {
      await chamarApi("/appointments", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setPetId("");
      setServiceId("");
      setDia("");
      setHoraInicio("");
      const r = await chamarApi(`/appointments${date ? `?date=${date}` : ""}`);
      setItems(Array.isArray(r) ? r : r.data);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Não foi possível agendar.";
      toast?.error(msg);
    } finally {
      if (decrementar) decrementar();
    }
  };

  const remove = async (id: number) => {
    const ok = await confirmar?.({
      mensagem: "Tem certeza que deseja excluir este agendamento?",
    });
    if (!ok) return;
    if (incrementar) incrementar();
    try {
      await chamarApi(`/appointments/${id}`, { method: "DELETE" });
      const r = await chamarApi(`/appointments${date ? `?date=${date}` : ""}`);
      setItems(Array.isArray(r) ? r : r.data);
      toast?.success("Agendamento excluído.");
    } finally {
      if (decrementar) decrementar();
    }
  };
  return (
    <div className="card">
      <h2 className="text-xl mb-2">Agendamentos</h2>
      <div className="mb-3 flex items-end gap-2">
        <div>
          <label className="block text-xs text-gray-600 mb-1">
            Filtrar por dia
          </label>
          <input
            type="date"
            className="border rounded px-3 py-2"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </div>

      {editingId && (
        <form
          className="mb-4 grid grid-cols-1 md:grid-cols-5 gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            saveEdit();
          }}
        >
          <div>
            <label className="block text-xs text-gray-600 mb-1">Dia</label>
            <input
              type="date"
              min={hojeISO}
              required
              className="border rounded px-3 py-2 w-full"
              value={editDia}
              onChange={(e) => setEditDia(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-gray-600 mb-1">Hora início</label>
            <input
              type="time"
              step={60}
              required
              className="border rounded px-3 py-2 w-full"
              value={editHoraInicio}
              onChange={(e) => setEditHoraInicio(e.target.value)}
            />
          </div>
          <div className="flex items-end gap-2">
            <button type="submit" className="btn">Salvar</button>
            <button type="button" className="px-3 py-2 rounded border" onClick={cancelEdit}>Cancelar</button>
          </div>
        </form>
      )}

      <form
        className="mb-4 grid grid-cols-1 md:grid-cols-5 gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          create();
        }}
      >
        <div>
          <label className="block text-xs text-gray-600 mb-1">Pet</label>
          <select
            className="border rounded px-3 py-2 w-full"
            value={petId}
            onChange={(e) => setPetId(e.target.value)}
            required
          >
            <option value="">Selecione o Pet</option>
            {pets.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-600 mb-1">Serviço</label>
          <select
            className="border rounded px-3 py-2 w-full"
            value={serviceId}
            onChange={(e) => setServiceId(e.target.value)}
            required
          >
            <option value="">Selecione o Serviço</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-600 mb-1">Dia</label>
          <input
            type="date"
            min={hojeISO}
            className="border rounded px-3 py-2 w-full"
            value={dia}
            onChange={(e) => setDia(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-xs text-gray-600 mb-1">
            Hora início
          </label>
          <input
            type="time"
            step={60}
            className="border rounded px-3 py-2 w-full"
            value={horaInicio}
            onChange={(e) => setHoraInicio(e.target.value)}
            required
          />
        </div>
        <div className="flex items-end">
          <button type="submit" className="btn">Agendar</button>
        </div>
      </form>

      <div className="overflow-x-auto mt-4">
        <table className="min-w-full border border-gray-200 bg-white rounded">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="px-3 py-2 text-sm font-semibold text-gray-700 border-b">
                Data / Hora
              </th>
              <th className="px-3 py-2 text-sm font-semibold text-gray-700 border-b">
                Pet
              </th>
              <th className="px-3 py-2 text-sm font-semibold text-gray-700 border-b">
                Serviço
              </th>
              <th className="px-3 py-2 text-sm font-semibold text-gray-700 border-b w-20">
                Ações
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((a) => (
              <tr key={a.id} className="hover:bg-gray-50">
                <td className="px-3 py-2 text-sm text-gray-800 border-b">
                  {new Date(a.starts_at).toLocaleString()}
                </td>
                <td className="px-3 py-2 text-sm text-gray-600 border-b">
                  {a.pet?.name || "—"}
                </td>
                <td className="px-3 py-2 text-sm text-gray-600 border-b">
                  {a.service ? a.service.name : "—"}
                </td>
                <td className="px-3 py-2 text-sm border-b">
                  <div className="flex items-center gap-2">
                    <button
                      className="inline-flex items-center justify-center w-8 h-8 rounded-md hover:bg-blue-50 text-blue-600 border border-blue-200"
                      onClick={() => startEdit(a)}
                      aria-label="Editar"
                      title="Editar"
                    >
                      <EditIcon className="w-4 h-4" />
                      <span className="sr-only">Editar</span>
                    </button>
                    <button
                      className="inline-flex items-center justify-center w-8 h-8 rounded-md hover:bg-red-50 text-red-600 border border-red-200"
                      onClick={() => remove(a.id)}
                      aria-label="Excluir"
                      title="Excluir"
                    >
                      <TrashIcon className="w-4 h-4" />
                      <span className="sr-only">Excluir</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function Aplicacao() {
  const [ativo, setAtivo] = useState(0);
  const incrementar = useCallback(() => setAtivo((a) => a + 1), []);
  const decrementar = useCallback(
    () => setAtivo((a) => Math.max(0, a - 1)),
    []
  );
  return (
    <BrowserRouter>
      <CtxLoading.Provider value={{ ativo, incrementar, decrementar }}>
        <ProvedorNotificacao>
          <ProvedorAutenticacao>
            <Routes>
              <Route
                path="/login"
                element={
                  <LayoutBasico>
                    <PaginaLogin />
                  </LayoutBasico>
                }
              />
              <Route
                path="/"
                element={
                  <LayoutBasico>
                    <HomePage />
                  </LayoutBasico>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <RotaPrivada>
                    <LayoutBasico>
                      <Painel />
                    </LayoutBasico>
                  </RotaPrivada>
                }
              />
              <Route
                path="/pets"
                element={
                  <RotaPrivada>
                    <LayoutBasico>
                      <PaginaPets />
                    </LayoutBasico>
                  </RotaPrivada>
                }
              />
              <Route
                path="/services"
                element={
                  <RotaPrivada>
                    <LayoutBasico>
                      <PaginaServicos />
                    </LayoutBasico>
                  </RotaPrivada>
                }
              />
              <Route
                path="/appointments"
                element={
                  <RotaPrivada>
                    <LayoutBasico>
                      <PaginaAgendamentos />
                    </LayoutBasico>
                  </RotaPrivada>
                }
              />
            </Routes>
          </ProvedorAutenticacao>
        </ProvedorNotificacao>
      </CtxLoading.Provider>
    </BrowserRouter>
  );
}
