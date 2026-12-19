import { useEffect, useState, FormEvent } from "react";
import { createRoot } from "react-dom/client";
import { createClient } from "@supabase/supabase-js";
import {
  ArrowRight,
  ArrowUpRight,
  UserRound,
  House,
  Warehouse,
  CarFront,
  Wrench,
  CircleDot,
  Disc3,
  Settings,
  SlidersVertical,
  Cog,
  Plus,
  Printer,
  Trash2,
  Menu,
  X,
  LogOut,
  RefreshCw,
} from "lucide-react";
import gsap from "gsap";
import "@fontsource/barlow/latin-400.css";
import "@fontsource/barlow/latin-600.css";
import "@fontsource/barlow/latin-700.css";
import "@fontsource/barlow-condensed/latin-800-italic.css";
import "./style.css";

const { VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: key } = import.meta.env;
const db = url && key ? createClient(url, key) : null;
const wa = "https://wa.me/5511951425210",
  cnpj = "63.716.762/0001-09";
const tipos = [
  "A domicílio",
  "Na oficina",
  "Lava-rápido com busca e leva",
  "A confirmar",
];
const servicos = [
  "Manutenção geral",
  "Alinhamento e balanceamento",
  "Troca de pneus",
  "Suspensão",
  "Embreagem",
  "Cabeçote",
];
const catalogo = [Wrench, Disc3, CircleDot, SlidersVertical, Cog, Settings];
const pedidos = "Solicitações",
  ordens = "Ordens",
  agenda = "Agenda",
  fin = "Financeiro",
  est = "Estoque";
const schema: Record<string, string[]> = {
  [pedidos]: ["nome", "fone", "carro", "bairro", "tipo", "servico", "status"],
  Clientes: ["nome", "fone", "email", "obs"],
  Veículos: ["carro", "placa", "nome", "km", "obs"],
  [ordens]: [
    "nome",
    "fone",
    "carro",
    "placa",
    "servico",
    "pecas",
    "mao",
    "status",
    "obs",
  ],
  [agenda]: ["quando", "nome", "fone", "carro", "servico", "tipo", "status"],
  [fin]: ["dia", "descricao", "mov", "valor"],
  [est]: ["item", "qt", "min", "custo"],
};
const labels: Record<string, string> = {
  nome: "Nome",
  fone: "WhatsApp com DDD",
  carro: "Modelo e ano",
  bairro: "Bairro e cidade",
  tipo: "Atendimento",
  servico: "Serviço ou problema",
  status: "Situação",
  email: "E-mail",
  obs: "Observações",
  placa: "Placa",
  km: "Quilometragem",
  pecas: "Peças (R$)",
  mao: "Mão de obra (R$)",
  quando: "Data e horário",
  dia: "Data",
  descricao: "Descrição",
  mov: "Movimento",
  valor: "Valor (R$)",
  item: "Peça ou produto",
  qt: "Quantidade",
  min: "Estoque mínimo",
  custo: "Custo unitário (R$)",
};
const status: Record<string, string[]> = {
  [pedidos]: ["Pendente", "Em análise", "Aprovada", "Recusada", "Finalizada"],
  [ordens]: [
    "Orçamento",
    "Autorizada",
    "Em execução",
    "Concluída",
    "Cancelada",
  ],
  [agenda]: ["Agendado", "Confirmado", "Concluído", "Cancelado"],
};
type Data = Record<string, string>;
type Row = {
  id: string;
  kind: string;
  data: Data;
  owner: string | null;
  created: string;
  rev: number;
};
const money = (x: number) =>
  x.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const total = (d: Data) => money(Number(d.pecas) + Number(d.mao));
const pretty = (v: string) =>
  v.slice(0, 10).split("-").reverse().join("/") + " " + v.slice(11);
const code = (r: Row) => r.id.slice(0, 8).toUpperCase();
const logo = (
  <a href="#inicio">
    <img width="190" src="/logo.png" alt="Caio Mecânica Rápida" />
  </a>
);
function Fields({
  kind,
  d = {},
  customer = false,
}: {
  kind: string;
  d?: Data;
  customer?: boolean;
}) {
  return (
    <div className="grid sm:grid-cols-2 gap-4">
      {schema[kind].map((k) => {
        if (customer && k === "status") return null;
        const options =
          k === "status"
            ? status[kind]
            : k === "tipo"
              ? tipos
              : k === "mov"
                ? ["Entrada", "Saída"]
                : null;
        const price = ["valor", "pecas", "mao", "custo"].includes(k);
        const type =
          price || ["qt", "min", "km"].includes(k)
            ? "number"
            : k === "quando"
              ? "datetime-local"
              : k === "dia"
                ? "date"
                : k === "email"
                  ? "email"
                  : k === "fone"
                    ? "tel"
                    : "text";
        const attr = {
          name: k,
          defaultValue: d[k] ?? (price ? "0" : ""),
          required: !["obs", "email", "km", "placa"].includes(k),
        };
        return (
          <label
            key={k}
            className={
              ["servico", "obs", "tipo"].includes(k) ? "sm:col-span-2" : ""
            }
          >
            {labels[k]}
            {!attr.required ? " (opcional)" : ""}
            {options ? (
              <select {...attr}>
                {options.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ) : ["obs", "servico"].includes(k) ? (
              <textarea
                {...attr}
                maxLength={800}
                rows={3}
                placeholder={
                  customer ? "Ex. Preciso trocar os pneus dianteiros." : ""
                }
              />
            ) : (
              <input
                {...attr}
                maxLength={100}
                type={type}
                placeholder={
                  k === "fone"
                    ? "(11) 99999-9999"
                    : k === "carro"
                      ? "Gol 2015"
                      : ""
                }
                min={k === "valor" ? 0.01 : 0}
                step={price ? 0.01 : 1}
                max={type === "number" ? 99999999 : undefined}
              />
            )}
          </label>
        );
      })}
    </div>
  );
}
function read(form: HTMLFormElement) {
  const d = Object.fromEntries(
    [...new FormData(form)].map(([k, v]) => [k, String(v).trim()]),
  );
  if (
    Object.keys(d).some(
      (k) => !d[k] && !["obs", "email", "km", "placa", "owner"].includes(k),
    )
  )
    throw Error("Preencha os campos obrigatórios.");
  if (d.fone && !/^\d{10,11}$/.test(d.fone.replace(/\D/g, "")))
    throw Error("Informe o telefone com DDD, sem o código do país.");
  return d;
}
const demoKey = "caio-demo-v1";
function sample(): Row[] {
  return JSON.parse(localStorage.getItem(demoKey) ?? "[]");
}
async function save(
  kind: string,
  data: Data,
  owner: string | null,
  demo: boolean,
  row?: Row,
  remove = false,
) {
  const obj = { kind, data, owner };
  if (demo) {
    let all = sample();
    if (
      kind === agenda &&
      !remove &&
      data.status !== "Cancelado" &&
      all.some(
        (a) =>
          a.kind === agenda &&
          a.id !== row?.id &&
          a.data.status !== "Cancelado" &&
          a.data.quando === data.quando,
      )
    )
      throw Error("Horário ocupado.");
    all = all.filter((a) => a.id !== row?.id);
    if (!remove)
      all.unshift({
        ...obj,
        id: row?.id || crypto.randomUUID(),
        created: row?.created || new Date().toISOString(),
        rev: 1,
      });
    localStorage.setItem(demoKey, JSON.stringify(all));
    return;
  }
  if (!db) throw Error("Configure o Supabase.");
  const t = db.from("oficina");
  const q = row
    ? (remove ? t.delete() : t.update({ ...obj, rev: row.rev + 1 }))
        .eq("id", row.id)
        .eq("rev", row.rev)
    : t.insert(obj);
  const r = await q.select("id").single();
  if (r.error)
    throw Error(
      r.error.code === "23505"
        ? "Horário ocupado."
        : "Não foi possível salvar. Confira sua conexão, atualize os registros e tente novamente.",
    );
}
function Home({ uid }: { uid: string }) {
  const [menu, M] = useState(false),
    [choice, C] = useState<Data>({}),
    [result, R] = useState(""),
    [busy, B] = useState(false),
    [err, E] = useState("");
  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      gsap.fromTo(
        ".intro",
        { y: 15, opacity: 0 },
        { opacity: 1, y: 0, duration: 0.45 },
      );
  }, []);
  async function request(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    E("");
    B(true);
    try {
      const d = read(e.currentTarget);
      if (uid) await save(pedidos, { ...d, status: "Pendente" }, uid, false);
      const link =
        wa +
        "?text=" +
        encodeURIComponent(
          [
            "Olá, Caio! Gostaria de um orçamento.",
            ...Object.entries(d).map(([k, v]) => labels[k] + ": " + v),
          ].join("\n"),
        );
      R(link);
      if (!uid) location.assign(link);
    } catch (x) {
      E((x as Error).message);
    } finally {
      B(false);
    }
  }
  function choose(d: Data) {
    R("");
    C(d);
  }
  return (
    <>
      <header>
        <div className="wrap flex items-center justify-between">
          {logo}
          <nav className={menu ? "open" : ""} onClick={() => M(false)}>
            <a href="#servicos">Serviços</a>
            <a href="#atendimento">Atendimento</a>
            <a href="#orcamento">Orçamento</a>
          </nav>
          <a className="outlineBtn" href="#cliente">
            <UserRound size={17} />
            {uid ? "Minha conta" : "Área do cliente"}
          </a>
          <button
            aria-label="Menu"
            aria-expanded={menu}
            className="md:hidden"
            onClick={() => M(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main>
        <section className="hero">
          <div
            className="car"
            role="img"
            aria-label="Gol grafite com a marca Caio Mecânica Rápida"
          />
          <div className="wrap intro">
            <small>Mecânica a domicílio e na oficina</small>
            <h1>
              Mecânica rápida.
              <br />
              <em>Direto no seu portão.</em>
            </h1>
            <p>
              Conte o que seu carro precisa e consulte a disponibilidade de
              atendimento no seu bairro.
            </p>
            <a className="btn" href="#orcamento">
              Pedir orçamento <ArrowRight size={21} />
            </a>
            <a className="direct" href={wa}>
              Falar no WhatsApp <ArrowUpRight size={17} />
            </a>
          </div>
        </section>
        <div className="strip">
          <div className="wrap grid md:grid-cols-3">
            {[House, Warehouse, CarFront].map((I, i) => (
              <a
                key={i}
                href="#orcamento"
                onClick={() => choose({ tipo: tipos[i] })}
              >
                <I size={31} />
                <strong>
                  {["A domicílio", "Na oficina", "Lava-rápido"][i]}
                </strong>
                <span>
                  {
                    [
                      "Consulte a cobertura",
                      "Manutenção e reparos",
                      "Com busca e leva",
                    ][i]
                  }
                </span>
                <ArrowUpRight size={18} />
              </a>
            ))}
          </div>
        </div>
        <section className="wrap blockpad" id="servicos">
          <small>Serviços automotivos</small>
          <h2>O que fazemos</h2>
          <div className="grid md:grid-cols-3 sm:grid-cols-2 gap-3 mt-8">
            {catalogo.map((I, i) => (
              <a
                className="tile"
                key={i}
                href="#orcamento"
                onClick={() => choose({ servico: servicos[i] })}
              >
                <I />
                <strong>{servicos[i]}</strong>
                <ArrowUpRight size={18} />
              </a>
            ))}
          </div>
        </section>
        <section id="atendimento">
          <div className="wrap flex flex-wrap items-center gap-6 py-10">
            <img
              width="108"
              className="rounded-lg"
              src="/caio.png"
              alt="Caio"
            />
            <div className="flex-1 min-w-56">
              <small>Atendimento</small>
              <h2>Fale com o Caio</h2>
              <p>
                O Caio confirma o local, o horário e o valor antes do serviço.
              </p>
            </div>
            <a href={wa} className="outlineBtn">
              WhatsApp (11) 95142-5210 <ArrowUpRight size={18} />
            </a>
          </div>
        </section>
        <section
          className="wrap blockpad grid md:grid-cols-2 gap-10"
          id="orcamento"
        >
          <div>
            <small>Orçamento</small>
            <h2>O que seu carro precisa?</h2>
            <p>
              {uid
                ? "Seu pedido será salvo na sua conta. Depois, você pode continuar pelo WhatsApp."
                : "Preencha os dados para revisar e enviar sua mensagem no WhatsApp."}
            </p>
            {!uid && db && (
              <a href="#cliente" className="link">
                Entre antes de preencher para acompanhar pelo site
              </a>
            )}
          </div>
          {result ? (
            <div className="panel">
              <h3>{uid ? "Pedido salvo" : "Mensagem pronta"}</h3>
              <a className="btn" href={result}>
                Continuar no WhatsApp <ArrowRight />
              </a>
              <button className="block mt-5" onClick={() => choose({})}>
                Novo pedido
              </button>
            </div>
          ) : (
            <form
              className="panel"
              key={JSON.stringify(choice)}
              onSubmit={request}
            >
              <Fields kind={pedidos} d={choice} customer />
              <p className="text-sm my-4">
                Usaremos seus dados para responder à solicitação.{" "}
                {uid
                  ? "O pedido ficará registrado na oficina."
                  : "Como visitante, o envio é feito só pelo WhatsApp."}
              </p>
              <b role="alert">{err}</b>
              <button disabled={busy} className="btn">
                {busy
                  ? "Salvando…"
                  : uid
                    ? "Registrar solicitação"
                    : "Abrir WhatsApp"}{" "}
                <ArrowRight />
              </button>
            </form>
          )}
        </section>
      </main>
      <footer>
        <div className="wrap flex flex-wrap items-center justify-between gap-5">
          {logo}
          <span>CNPJ {cnpj}</span>
          <a href="tel:+5511954249379">Recados (11) 95424-9379</a>
          <a href="#admin">Painel do Caio</a>
        </div>
      </footer>
    </>
  );
}
function Board({
  admin,
  demo,
  uid,
}: {
  admin: boolean;
  demo: boolean;
  uid: string;
}) {
  const [kind, K] = useState(pedidos),
    [rows, S] = useState<Row[]>([]),
    [edit, T] = useState<{
      row?: Row;
      data: Data;
      owner: string | null;
    } | null>(null),
    [filter, F] = useState(""),
    [q, Q] = useState(""),
    [err, E] = useState(""),
    [busy, B] = useState(false),
    [tick, U] = useState(0),
    [fail, L] = useState("");
  useEffect(() => {
    let alive = true,
      working = false;
    async function load() {
      if (working) return;
      working = true;
      try {
        let all: Row[] = [];
        if (demo) all = sample();
        else if (db)
          for (let start = 0; ; start += 500) {
            let query = db
              .from("oficina")
              .select("*")
              .order("created", { ascending: false })
              .order("id")
              .range(start, start + 499);
            if (!admin) query = query.eq("owner", uid);
            const { data, error } = await query;
            if (error) throw error;
            all.push(...data);
            if (data.length < 500) break;
          }
        if (alive) {
          S(all.filter((r) => admin || r.owner === uid));
          L("");
        }
      } catch {
        if (alive)
          L("Falha ao atualizar. Confira a conexão e a configuração do banco.");
      } finally {
        working = false;
      }
    }
    load();
    const id = setInterval(() => {
      if (!document.hidden) load();
    }, 20000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [tick]);
  function change(k: string) {
    K(k);
    F("");
    Q("");
    T(null);
    E("");
  }
  function add(k: string, r?: Row) {
    change(k);
    T({
      data: { ...r?.data, status: status[k]?.[0] },
      owner: r?.owner ?? (demo ? "demo" : null),
    });
    window.scrollTo(0, 0);
  }
  async function commit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!edit || busy) return;
    B(true);
    E("");
    try {
      const data = read(e.currentTarget);
      if (!admin) data.status = "Pendente";
      await save(kind, data, edit.owner, demo, edit.row);
      T(null);
      U((x) => x + 1);
    } catch (x) {
      E((x as Error).message);
    } finally {
      B(false);
    }
  }
  const list = rows.filter(
    (r) =>
      r.kind === kind &&
      (!filter || r.data.status === filter) &&
      [code(r), ...Object.values(r.data)]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  if (kind === agenda)
    list.sort((a, b) => a.data.quando.localeCompare(b.data.quando));
  const pending = rows.filter(
    (r) => r.kind === pedidos && r.data.status === "Pendente",
  ).length;
  const sum = (mov: string) =>
    list.reduce((n, r) => n + (r.data.mov === mov ? +r.data.valor : 0), 0);
  return (
    <div className="wrap board py-10">
      {demo && (
        <div className="notice">
          Demonstração local · Use dados fictícios.{" "}
          <a className="underline" href={admin ? "#cliente" : "#admin"}>
            Ver como {admin ? "cliente" : "Caio"}
          </a>
        </div>
      )}
      <div className="flex items-center justify-between my-6">
        <small>{admin ? "Painel do Caio" : "Área do cliente"}</small>
        <button
          className="flex gap-2"
          onClick={async () => {
            if (db) await db.auth.signOut();
            location.hash = "inicio";
          }}
        >
          <LogOut size={18} /> Sair
        </button>
      </div>
      <div className="tabs">
        {(admin
          ? Object.keys(schema)
          : [pedidos, "Veículos", ordens, agenda]
        ).map((k) => (
          <button
            key={k}
            className={kind === k ? "active" : ""}
            onClick={() => change(k)}
          >
            {k}
            {k === pedidos ? " (" + pending + ")" : ""}
          </button>
        ))}
      </div>
      <div className="flex items-center justify-between flex-wrap gap-4 my-7">
        <h2>{kind === ordens ? "Ordens de serviço" : kind}</h2>
        {!edit && (admin || kind === pedidos) && (
          <button
            className="btn"
            onClick={() => {
              if (!admin && !demo) location.hash = "orcamento";
              else add(kind);
            }}
          >
            <Plus size={18} />
            {kind === pedidos ? "Nova solicitação" : "Adicionar"}
          </button>
        )}
      </div>
      <b role="alert">{fail}</b>
      {edit ? (
        <form className="panel" onSubmit={commit}>
          <h3>{edit.row ? "Editar registro" : "Novo registro"}</h3>
          {admin && [ordens, agenda, "Veículos"].includes(kind) && (
            <p className="mb-4">
              {edit.owner
                ? "Visível para o cliente vinculado."
                : "Registro interno. Para compartilhar, crie a partir da solicitação do cliente."}
            </p>
          )}
          <Fields kind={kind} d={edit.data} customer={!admin} />
          <b role="alert">{err}</b>
          <div className="flex gap-6 mt-6">
            <button disabled={busy} className="btn">
              Salvar
            </button>
            <button
              type="button"
              onClick={() => {
                T(null);
                E("");
              }}
            >
              Cancelar
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="flex gap-3 items-center mb-6">
            <input
              type="search"
              placeholder="Buscar registros"
              aria-label="Buscar registros"
              value={q}
              onChange={(e) => Q(e.target.value)}
            />
            {status[kind] && (
              <select
                className="max-w-[42%]"
                aria-label="Filtrar por situação"
                value={filter}
                onChange={(e) => F(e.target.value)}
              >
                <option value="">Todas as situações</option>
                {status[kind].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            )}
            <button aria-label="Atualizar" onClick={() => U((x) => x + 1)}>
              <RefreshCw />
            </button>
          </div>
          {kind === fin && (
            <div className="notice">
              Entradas {money(sum("Entrada"))} · Saídas {money(sum("Saída"))} ·
              Saldo {money(sum("Entrada") - sum("Saída"))}
            </div>
          )}
          {kind === est && (
            <div className="notice">
              Reposição necessária em{" "}
              {list.filter((r) => +r.data.qt <= +r.data.min).length} item(ns)
            </div>
          )}
          <b role="alert">{err}</b>
          {!list.length && !fail && (
            <p className="panel">Nenhum registro encontrado.</p>
          )}
          {list.map((r) => {
            const d = r.data;
            return (
              <article className="panel mb-4" key={r.id}>
                <div className="flex justify-between gap-2 flex-wrap">
                  <small>
                    {kind} · {code(r)}
                  </small>
                  <span>{new Date(r.created).toLocaleDateString("pt-BR")}</span>
                </div>
                <div className="hidden print:block">
                  Caio Mecânica Rápida · CNPJ {cnpj} · (11) 95142-5210
                </div>
                <h3>
                  {d.nome || d.descricao || d.item}{" "}
                  {kind === est && +d.qt <= +d.min ? "· Repor" : ""}
                </h3>
                <div className="grid sm:grid-cols-2 gap-2">
                  {schema[kind]
                    .filter(
                      (k) => d[k] && !["nome", "descricao", "item"].includes(k),
                    )
                    .map((k) => (
                      <div key={k}>
                        <span>{labels[k]} · </span>
                        {["quando", "dia"].includes(k)
                          ? pretty(d[k])
                          : ["valor", "mao", "pecas", "custo"].includes(k)
                            ? money(+d[k])
                            : d[k]}
                      </div>
                    ))}
                </div>
                {kind === ordens && <h3>Total {total(d)}</h3>}
                <div className="actions">
                  {admin && (
                    <>
                      <button
                        onClick={() => {
                          T({ row: r, data: d, owner: r.owner });
                          E("");
                          window.scrollTo(0, 0);
                        }}
                      >
                        Editar
                      </button>
                      {kind === pedidos &&
                        [ordens, agenda, "Clientes", "Veículos"].map((k) => (
                          <button key={k} onClick={() => add(k, r)}>
                            + {k}
                          </button>
                        ))}
                      {d.fone && (
                        <a
                          href={"https://wa.me/55" + d.fone.replace(/\D/g, "")}
                        >
                          WhatsApp
                        </a>
                      )}
                      <button
                        aria-label="Excluir"
                        onClick={async () => {
                          if (confirm("Excluir este registro definitivamente?"))
                            try {
                              await save(kind, d, r.owner, demo, r, true);
                              U((x) => x + 1);
                            } catch (x) {
                              E((x as Error).message);
                            }
                        }}
                      >
                        <Trash2 size={18} />
                      </button>
                    </>
                  )}
                  {kind === ordens && (
                    <button
                      onClick={(e) => {
                        const a = e.currentTarget.closest("article")!;
                        a.classList.add("paper");
                        window.print();
                        a.classList.remove("paper");
                      }}
                    >
                      <Printer size={18} /> Imprimir / PDF
                    </button>
                  )}
                  {!admin && (
                    <a
                      href={
                        wa +
                        "?text=" +
                        encodeURIComponent(
                          "Olá, Caio! Quero falar sobre " +
                            kind +
                            " #" +
                            code(r) +
                            " " +
                            (d.carro || ""),
                        )
                      }
                    >
                      Falar com o Caio
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </>
      )}
    </div>
  );
}
function Login({ admin, reset }: { admin: boolean; reset: boolean }) {
  const [mode, M] = useState(reset ? "Nova senha" : "Entrar"),
    [msg, P] = useState(""),
    [busy, B] = useState(false);
  async function go(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    B(true);
    P("");
    const values = new FormData(e.currentTarget),
      email = String(values.get("email")).trim(),
      password = String(values.get("password"));
    try {
      const a = db!.auth,
        redirectTo = location.origin + "/";
      const r =
        mode === "Entrar"
          ? await a.signInWithPassword({ email, password })
          : mode === "Criar conta"
            ? await a.signUp({
                email,
                password,
                options: { emailRedirectTo: redirectTo },
              })
            : reset
              ? await a.updateUser({ password })
              : await a.resetPasswordForEmail(email, { redirectTo });
      if (r.error) throw r.error;
      if (reset) location.hash = "cliente";
      else if (mode !== "Entrar")
        P("Confira seu e-mail e a pasta de spam para continuar.");
    } catch {
      P(
        "Não foi possível concluir. Confira os dados, a conexão e a confirmação do e-mail.",
      );
    } finally {
      B(false);
    }
  }
  return (
    <form className="panel max-w-md mx-auto my-16 grid gap-4" onSubmit={go}>
      <small>{admin ? "Painel do Caio" : "Área do cliente"}</small>
      <h2>{mode}</h2>
      {!reset && (
        <label>
          E-mail
          <input name="email" type="email" required />
        </label>
      )}
      {mode !== "Recuperar senha" && (
        <label>
          {reset ? "Nova senha" : "Senha"}
          <input
            name="password"
            type="password"
            minLength={mode === "Entrar" ? 1 : 8}
            required
            placeholder={mode === "Entrar" ? "" : "Pelo menos 8 caracteres"}
          />
        </label>
      )}
      <button className="btn" disabled={busy}>
        {mode}
      </button>
      <p role="status">{msg}</p>
      {!reset &&
        ["Entrar", "Criar conta", "Recuperar senha"]
          .filter((m) => m !== mode && (!admin || m !== "Criar conta"))
          .map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                M(m);
                P("");
              }}
            >
              {m}
            </button>
          ))}
    </form>
  );
}
const allowDemo =
  ["localhost", "127.0.0.1"].includes(location.hostname) ||
  new URLSearchParams(location.search).get("demo") === "1";
function App() {
  const [page, H] = useState(location.hash),
    [uid, A] = useState(""),
    [role, G] = useState(""),
    [ready, D] = useState(!db);
  useEffect(() => {
    const hash = () => H(location.hash);
    window.addEventListener("hashchange", hash);
    db?.auth.onAuthStateChange((event, s) => {
      A(s?.user.id || "");
      D(true);
      if (event === "PASSWORD_RECOVERY") location.hash = "senha";
      else if (event === "SIGNED_IN" && !location.hash)
        location.hash = "cliente";
    });
    return () => window.removeEventListener("hashchange", hash);
  }, []);
  useEffect(() => {
    G("");
    if (uid && db)
      db.from("caio_admin")
        .select("uid")
        .eq("uid", uid)
        .maybeSingle()
        .then(({ data }) => G(data?.uid || "-"));
  }, [uid]);
  useEffect(() => {
    if (ready)
      requestAnimationFrame(() => {
        const el = document.getElementById(page.slice(1));
        if (el) el.scrollIntoView();
        else window.scrollTo(0, 0);
      });
  }, [page, ready]);
  const admin = page === "#admin";
  if (!ready) return <p className="wrap">Carregando…</p>;
  if (!admin && page !== "#cliente" && page !== "#senha")
    return <Home uid={uid} />;
  return (
    <>
      <header>
        <div className="wrap flex justify-between items-center">
          {logo}
          <a href="#inicio">Voltar ao site</a>
        </div>
      </header>
      {!db && !allowDemo ? (
        <div className="wrap py-16">
          <small>Caio Mecânica Rápida</small>
          <h2>Área em configuração</h2>
          <p>Enquanto isso, solicite seu orçamento pelo WhatsApp.</p>
          <a className="btn mt-5" href="#orcamento">
            Pedir orçamento
          </a>
        </div>
      ) : db && (!uid || page === "#senha") ? (
        <div className="wrap">
          <Login key={page} admin={admin} reset={page === "#senha"} />
        </div>
      ) : db && admin && role !== uid ? (
        <div className="wrap py-10">
          {role ? (
            <>
              <p>Conta sem acesso administrativo.</p>
              <button className="btn" onClick={() => db.auth.signOut()}>
                Trocar conta
              </button>
            </>
          ) : (
            "Verificando acesso…"
          )}
        </div>
      ) : (
        <Board key={page + uid} uid={uid || "demo"} admin={admin} demo={!db} />
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
if (import.meta.env.PROD && "serviceWorker" in navigator)
  window.addEventListener("load", () =>
    navigator.serviceWorker.register("/sw.js"),
  );
