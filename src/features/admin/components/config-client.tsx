"use client";

import { useState, useTransition } from "react";
import {
  criarZona,
  editarZona,
  excluirZona,
  salvarConfigLoja,
  salvarHorarios,
  togglePausado,
  toggleZonaAtivo,
} from "@/features/admin/config-actions";
import type { ConfigLojaAdmin, ZonaAdmin } from "@/features/admin/types";
import {
  ADMIN_INPUT_CLS,
  ADMIN_SELECT_CLS,
  ConfirmDialog,
  Modal,
  isNextRedirect,
  useAdminToast,
} from "@/features/admin/components/admin-ui";
import { formatBRL } from "@/lib/format";

const DIAS_SEMANA = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

type ZonaModalState =
  | { type: "none" }
  | { type: "nova" }
  | { type: "editar"; zona: ZonaAdmin };

export function ConfigClient({
  config,
  zonas,
}: {
  config: ConfigLojaAdmin;
  zonas: ZonaAdmin[];
}) {
  const { toast } = useAdminToast();
  const [pending, startTransition] = useTransition();
  const [zonaModal, setZonaModal] = useState<ZonaModalState>({ type: "none" });
  const [excluirAlvo, setExcluirAlvo] = useState<ZonaAdmin | null>(null);

  // Modal fields for Zona
  const [bairro, setBairro] = useState("");
  const [taxa, setTaxa] = useState("");
  const [tempoEstimado, setTempoEstimado] = useState("");

  function run(fn: () => Promise<void>, msg: string) {
    startTransition(async () => {
      try {
        await fn();
        toast.success(msg);
      } catch (err) {
        if (isNextRedirect(err)) throw err;
        toast.error("Não foi possível salvar a configuração.");
      }
    });
  }

  function abrirNovaZona() {
    setBairro("");
    setTaxa("");
    setTempoEstimado("");
    setZonaModal({ type: "nova" });
  }

  function abrirEditarZona(z: ZonaAdmin) {
    setBairro(z.bairro);
    setTaxa(String(z.taxa));
    setTempoEstimado(z.tempoEstimado !== null ? String(z.tempoEstimado) : "");
    setZonaModal({ type: "editar", zona: z });
  }

  function handleSubmitZona(e: React.FormEvent) {
    e.preventDefault();
    const fd = new FormData();
    fd.set("bairro", bairro);
    fd.set("taxa", taxa);
    if (tempoEstimado.trim()) fd.set("tempoEstimado", tempoEstimado);

    if (zonaModal.type === "nova") {
      setZonaModal({ type: "none" });
      run(() => criarZona(fd), "Zona de entrega adicionada.");
    } else if (zonaModal.type === "editar") {
      fd.set("id", zonaModal.zona.id);
      setZonaModal({ type: "none" });
      run(() => editarZona(fd), "Zona de entrega atualizada.");
    }
  }

  function confirmarExclusaoZona() {
    if (!excluirAlvo) return;
    const z = excluirAlvo;
    const fd = new FormData();
    fd.set("id", z.id);
    setExcluirAlvo(null);
    run(() => excluirZona(fd), `Zona "${z.bairro}" excluída.`);
  }

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
          Configurações
        </h1>
        <p className="mt-0.5 text-sm text-neutral-500">
          Gerencie o funcionamento da loja, taxas de entrega, pedido mínimo,
          bairros e horários.
        </p>
      </header>

      {/* 1. Controle de pedidos */}
      <section
        className={`flex flex-wrap items-center justify-between gap-4 rounded-xl border p-5 shadow-xs ${
          config.pausado
            ? "border-amber-200 bg-amber-50/70"
            : "border-emerald-200/80 bg-white"
        }`}
      >
        <div className="flex items-start gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              config.pausado
                ? "bg-amber-100 text-amber-700"
                : "bg-emerald-50 text-emerald-600"
            }`}
          >
            <span className="material-symbols-outlined text-[22px]">
              {config.pausado ? "pause_circle" : "storefront"}
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-neutral-900">
                Controle de pedidos
              </h2>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  config.pausado
                    ? "bg-amber-100 text-amber-800"
                    : "bg-emerald-50 text-emerald-700"
                }`}
              >
                {config.pausado ? "Loja pausada" : "Recebendo pedidos"}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-neutral-600">
              {config.pausado
                ? "Os clientes não conseguem finalizar novos pedidos no cardápio."
                : "A loja está aberta para receber pedidos normalmente."}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={pending}
          onClick={() =>
            run(
              () => togglePausado(),
              config.pausado
                ? "Loja retomada! Pedidos liberados."
                : "Loja pausada. Novos pedidos bloqueados.",
            )
          }
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition disabled:opacity-60 ${
            config.pausado
              ? "bg-emerald-600 text-white hover:bg-emerald-700"
              : "border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">
            {config.pausado ? "play_arrow" : "pause"}
          </span>
          {config.pausado ? "Retomar pedidos" : "Pausar pedidos"}
        </button>
      </section>

      {/* 2. Taxa de entrega & Pedido mínimo */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          run(() => salvarConfigLoja(fd), "Configurações da loja salvas.");
        }}
        className="flex flex-col gap-5 rounded-xl border border-neutral-200/80 bg-white p-5 shadow-xs"
      >
        <div>
          <h2 className="text-sm font-bold text-neutral-900">
            Identidade, taxa de entrega e pedido mínimo
          </h2>
          <p className="text-xs text-neutral-500">
            Defina o nome exibido da loja, como o frete é calculado e o valor
            mínimo para pedidos.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex flex-col gap-1.5 text-sm font-medium text-neutral-700 sm:col-span-2">
            Nome da loja
            <input
              name="nomeLoja"
              defaultValue={config.nomeLoja ?? ""}
              placeholder="Ex.: DevoraFood Sorveteria"
              className={ADMIN_INPUT_CLS}
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-medium text-neutral-700">
            Tipo de taxa de entrega
            <select
              name="tipoTaxa"
              defaultValue={config.tipoTaxa}
              className={`${ADMIN_SELECT_CLS} w-full`}
            >
              <option value="FIXA">Taxa fixa</option>
              <option value="POR_BAIRRO">Por bairro (zonas)</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-medium text-neutral-700">
            Pedido mínimo (R$)
            <input
              name="pedidoMinimo"
              defaultValue={config.pedidoMinimo ?? ""}
              inputMode="decimal"
              placeholder="0,00"
              className={ADMIN_INPUT_CLS}
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-medium text-neutral-700">
            Taxa fixa (R$)
            <input
              name="taxaFixa"
              defaultValue={config.taxaFixa ?? ""}
              inputMode="decimal"
              placeholder="0,00"
              className={ADMIN_INPUT_CLS}
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-3">
          <p className="text-xs text-neutral-400">
            A taxa fixa é aplicada quando o tipo é “Taxa fixa”. Para “Por
            bairro”, cadastre as zonas abaixo.
          </p>
          <button
            type="submit"
            disabled={pending}
            className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary/90 disabled:opacity-60"
          >
            {pending ? "Salvando..." : "Salvar configurações"}
          </button>
        </div>
      </form>

      {/* 3. Zonas de entrega */}
      <section className="flex flex-col gap-4 rounded-xl border border-neutral-200/80 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-neutral-900">
              Zonas de entrega (por bairro)
            </h2>
            <p className="text-xs text-neutral-500">
              Configure a taxa e o tempo estimado para cada bairro atendido.
            </p>
          </div>
          <button
            type="button"
            onClick={abrirNovaZona}
            className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
            Adicionar zona
          </button>
        </div>

        {zonas.length === 0 ? (
          <div className="rounded-xl border border-dashed border-neutral-200 py-8 text-center text-xs text-neutral-400">
            Nenhuma zona cadastrada ainda.
          </div>
        ) : (
          <ul className="divide-y divide-neutral-100 rounded-xl border border-neutral-200/70">
            {zonas.map((z) => (
              <li
                key={z.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition hover:bg-neutral-50/70"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-sm font-semibold ${
                          z.ativo ? "text-neutral-900" : "text-neutral-400"
                        }`}
                      >
                        {z.bairro}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          z.ativo
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-neutral-100 text-neutral-500"
                        }`}
                      >
                        {z.ativo ? "Ativa" : "Inativa"}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-500">
                      Taxa: {formatBRL(z.taxa)}
                      {z.tempoEstimado !== null
                        ? ` · Estimativa: ${z.tempoEstimado} min`
                        : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => {
                      const fd = new FormData();
                      fd.set("id", z.id);
                      run(
                        () => toggleZonaAtivo(fd),
                        z.ativo
                          ? `Zona "${z.bairro}" desativada.`
                          : `Zona "${z.bairro}" ativada.`,
                      );
                    }}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                      z.ativo
                        ? "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50"
                        : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                    }`}
                  >
                    {z.ativo ? "Desativar" : "Ativar"}
                  </button>

                  <button
                    type="button"
                    onClick={() => abrirEditarZona(z)}
                    className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-50"
                  >
                    Editar
                  </button>

                  <button
                    type="button"
                    onClick={() => setExcluirAlvo(z)}
                    aria-label={`Excluir ${z.bairro}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <span className="material-symbols-outlined text-[17px]">
                      delete
                    </span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 4. Horários de funcionamento */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          run(() => salvarHorarios(fd), "Horários de funcionamento salvos.");
        }}
        className="flex flex-col gap-4 rounded-xl border border-neutral-200/80 bg-white p-5 shadow-xs"
      >
        <div>
          <h2 className="text-sm font-bold text-neutral-900">
            Horários de funcionamento
          </h2>
          <p className="text-xs text-neutral-500">
            Controle automático de abertura e fechamento no fuso de Brasília.
          </p>
        </div>

        <label className="flex items-start gap-2.5 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 text-sm">
          <input
            type="checkbox"
            name="ativo"
            defaultChecked={config.horarios.ativo}
            className="mt-0.5 h-4 w-4 rounded border-neutral-300 accent-primary"
          />
          <div>
            <span className="font-medium text-neutral-900">
              Aplicar horários automaticamente
            </span>
            <p className="text-xs text-neutral-500">
              Fora dos horários definidos abaixo, a loja não recebe pedidos.
            </p>
          </div>
        </label>

        <div className="divide-y divide-neutral-100 rounded-xl border border-neutral-200/70">
          {DIAS_SEMANA.map((nome, i) => (
            <div
              key={i}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-sm"
            >
              <label className="flex min-w-[150px] items-center gap-2.5 font-medium text-neutral-800">
                <input
                  type="checkbox"
                  name={`aberto_${i}`}
                  defaultChecked={config.horarios.dias[i].aberto}
                  className="h-4 w-4 rounded border-neutral-300 accent-primary"
                />
                {nome}
              </label>

              <div className="flex items-center gap-2">
                <input
                  type="time"
                  name={`abre_${i}`}
                  defaultValue={config.horarios.dias[i].abre}
                  className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-sm text-neutral-900 outline-none focus:border-primary"
                />
                <span className="text-xs text-neutral-400">às</span>
                <input
                  type="time"
                  name={`fecha_${i}`}
                  defaultValue={config.horarios.dias[i].fecha}
                  className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-sm text-neutral-900 outline-none focus:border-primary"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-3">
          <p className="text-xs text-neutral-400">
            Para virar a noite (ex.: 18:00 às 02:00), basta a hora de fechar ser
            menor que a de abrir.
          </p>
          <button
            type="submit"
            disabled={pending}
            className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary/90 disabled:opacity-60"
          >
            {pending ? "Salvando..." : "Salvar horários"}
          </button>
        </div>
      </form>

      {/* Modal: Criar / Editar Zona */}
      <Modal
        open={zonaModal.type !== "none"}
        onClose={() => setZonaModal({ type: "none" })}
        title={
          zonaModal.type === "editar"
            ? `Editar zona: ${zonaModal.zona.bairro}`
            : "Nova zona de entrega"
        }
      >
        <form onSubmit={handleSubmitZona} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm font-medium text-neutral-700">
            Bairro
            <input
              value={bairro}
              onChange={(e) => setBairro(e.target.value)}
              placeholder="Ex.: Centro"
              className={ADMIN_INPUT_CLS}
              autoFocus
              required
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5 text-sm font-medium text-neutral-700">
              Taxa (R$)
              <input
                value={taxa}
                onChange={(e) => setTaxa(e.target.value)}
                placeholder="5,00"
                inputMode="decimal"
                className={ADMIN_INPUT_CLS}
                required
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-neutral-700">
              Tempo estimado (min)
              <input
                value={tempoEstimado}
                onChange={(e) => setTempoEstimado(e.target.value)}
                placeholder="30"
                inputMode="numeric"
                className={ADMIN_INPUT_CLS}
              />
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setZonaModal({ type: "none" })}
              className="rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={pending}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary/90 disabled:opacity-60"
            >
              {zonaModal.type === "editar" ? "Salvar" : "Adicionar"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={excluirAlvo !== null}
        onClose={() => setExcluirAlvo(null)}
        onConfirm={confirmarExclusaoZona}
        loading={pending}
        variant="danger"
        title={excluirAlvo ? `Excluir zona "${excluirAlvo.bairro}"?` : ""}
        description="Este bairro deixará de aparecer nas opções de entrega."
        confirmLabel="Excluir"
      />
    </div>
  );
}
