import "server-only";
import { prisma } from "@/lib/prisma";
import { parseHorarios } from "@/features/pedido/horario";
import type {
  ClienteAdmin,
  ConfigLojaAdmin,
  DashboardHoje,
  FaturamentoMes,
  MesOpcao,
  PedidoAdminDetalhe,
  PedidoAdminResumo,
  ZonaAdmin,
} from "./types";

const STATUS_TERMINAIS = ["ENTREGUE", "CANCELADO"];

/** Garante que exista a linha única de ConfigLoja e a retorna. */
export async function garantirConfig() {
  const existente = await prisma.configLoja.findFirst();
  if (existente) return existente;
  return prisma.configLoja.create({ data: {} });
}

export async function getConfigLojaAdmin(): Promise<ConfigLojaAdmin> {
  const c = await garantirConfig();
  return {
    id: c.id,
    nomeLoja: c.nomeLoja,
    pausado: c.pausado,
    horarios: parseHorarios(c.horarios),
    tipoTaxa: c.tipoTaxa,
    taxaFixa: c.taxaFixa === null ? null : Number(c.taxaFixa),
    pedidoMinimo: c.pedidoMinimo === null ? null : Number(c.pedidoMinimo),
  };
}

export async function getZonas(): Promise<ZonaAdmin[]> {
  const zonas = await prisma.zonaEntrega.findMany({
    where: { deletedAt: null },
    orderBy: { bairro: "asc" },
  });
  return zonas.map((z) => ({
    id: z.id,
    bairro: z.bairro,
    taxa: Number(z.taxa),
    tempoEstimado: z.tempoEstimado,
    ativo: z.ativo,
  }));
}

/** Pedidos recentes para o admin (limite para não pesar). */
export async function getPedidosAdmin(limit = 50): Promise<PedidoAdminResumo[]> {
  const pedidos = await prisma.pedido.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { cliente: { select: { nome: true, telefone: true } } },
  });

  return pedidos.map((p) => ({
    id: p.id,
    numero: p.numero,
    status: p.status,
    tipoEntrega: p.tipoEntrega,
    formaPagamento: p.formaPagamento === "CARTAO" ? "PIX" : p.formaPagamento,
    total: Number(p.total),
    criadoEm: p.createdAt.toISOString(),
    clienteNome: p.cliente.nome,
    clienteTelefone: p.cliente.telefone,
    podeCancelar: !STATUS_TERMINAIS.includes(p.status),
  }));
}

/** Detalhe completo de um pedido para visualização isolada dentro do /admin. */
export async function getPedidoAdminDetalhe(
  id: string,
): Promise<PedidoAdminDetalhe | null> {
  const p = await prisma.pedido.findUnique({
    where: { id },
    include: {
      cliente: { select: { nome: true, telefone: true } },
      itens: { orderBy: { createdAt: "asc" } },
      pagamentos: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });
  if (!p) return null;

  const pag = p.pagamentos[0] ?? null;

  return {
    id: p.id,
    numero: p.numero,
    status: p.status,
    tipoEntrega: p.tipoEntrega,
    formaPagamento: p.formaPagamento === "CARTAO" ? "PIX" : p.formaPagamento,
    subtotal: Number(p.subtotal),
    taxaEntrega: Number(p.taxaEntrega),
    total: Number(p.total),
    trocoPara: p.trocoPara === null ? null : Number(p.trocoPara),
    observacao: p.observacao,
    enderecoSnapshot: p.enderecoSnapshot,
    complementoSnapshot: p.complementoSnapshot,
    referenciaSnapshot: p.referenciaSnapshot,
    bairroSnapshot: p.bairroSnapshot,
    criadoEm: p.createdAt.toISOString(),
    clienteNome: p.cliente.nome,
    clienteTelefone: p.cliente.telefone,
    podeCancelar: !STATUS_TERMINAIS.includes(p.status),
    pagamentoStatus: pag?.status ?? null,
    itens: p.itens.map((i) => ({
      id: i.id,
      nome: i.nomeProdutoSnapshot,
      quantidade: i.quantidade,
      tamanho: i.tamanho,
      opcoes: Array.isArray(i.opcoes)
        ? (i.opcoes as Array<{ grupo?: string; nome: string; precoExtra?: number }>)
        : [],
      precoUnitario: Number(i.precoUnitario),
      precoTotal: Number(i.precoTotal),
      observacao: i.observacao,
    })),
  };
}

/** Status que NÃO contam como faturamento (não pago / cancelado). */
const STATUS_NAO_FATURADO = ["AGUARDANDO_PAGAMENTO", "CANCELADO"] as const;

const MESES_PT = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

/** Início do dia de hoje (horário local do servidor). */
function inicioDeHoje(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

/** Limites [início, fimExclusivo) de um mês "YYYY-MM". */
function limitesDoMes(mes: string): { inicio: Date; fim: Date } {
  const [ano, m] = mes.split("-").map(Number);
  const inicio = new Date(ano, m - 1, 1, 0, 0, 0, 0);
  const fim = new Date(ano, m, 1, 0, 0, 0, 0); // 1º dia do mês seguinte
  return { inicio, fim };
}

/** Dashboard do dia: pedidos recebidos, em andamento, entregues, cancelados, faturamento e repasse ao entregador. */
export async function getDashboardHoje(): Promise<DashboardHoje> {
  const desde = inicioDeHoje();
  const [recebidos, emAndamento, entregues, cancelados, faturamento, entregas] =
    await Promise.all([
      prisma.pedido.count({ where: { createdAt: { gte: desde } } }),
      prisma.pedido.count({
        where: {
          createdAt: { gte: desde },
          status: {
            notIn: ["AGUARDANDO_PAGAMENTO", "ENTREGUE", "CANCELADO"],
          },
        },
      }),
      prisma.pedido.count({
        where: { createdAt: { gte: desde }, status: "ENTREGUE" },
      }),
      prisma.pedido.count({
        where: { createdAt: { gte: desde }, status: "CANCELADO" },
      }),
      prisma.pedido.aggregate({
        _sum: { total: true },
        where: {
          createdAt: { gte: desde },
          status: { notIn: [...STATUS_NAO_FATURADO] },
        },
      }),
      // Repasse ao entregador: taxa das entregas (DELIVERY) já ENTREGUES hoje.
      prisma.pedido.aggregate({
        _sum: { taxaEntrega: true },
        _count: true,
        where: {
          createdAt: { gte: desde },
          status: "ENTREGUE",
          tipoEntrega: "DELIVERY",
        },
      }),
    ]);
  return {
    recebidos,
    emAndamento,
    entregues,
    cancelados,
    faturamentoHoje:
      faturamento._sum.total === null ? 0 : Number(faturamento._sum.total),
    taxasEntregaHoje:
      entregas._sum.taxaEntrega === null ? 0 : Number(entregas._sum.taxaEntrega),
    qtdEntregasHoje: entregas._count,
  };
}

/** Faturamento de um mês "YYYY-MM" (apenas pedidos confirmados). */
export async function getHistoricoMensal(mes: string): Promise<FaturamentoMes> {
  const { inicio, fim } = limitesDoMes(mes);
  const agg = await prisma.pedido.aggregate({
    _sum: { total: true },
    _count: true,
    where: {
      createdAt: { gte: inicio, lt: fim },
      status: { notIn: [...STATUS_NAO_FATURADO] },
    },
  });
  return {
    mes,
    total: agg._sum.total === null ? 0 : Number(agg._sum.total),
    quantidade: agg._count,
  };
}

/** Últimos 3 meses (incluindo o atual) para o filtro do histórico. */
export function mesesDisponiveis(): MesOpcao[] {
  const hoje = new Date();
  const opcoes: MesOpcao[] = [];
  for (let i = 0; i < 3; i++) {
    const d = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
    const ano = d.getFullYear();
    const m = d.getMonth(); // 0-based
    const valor = `${ano}-${String(m + 1).padStart(2, "0")}`;
    opcoes.push({ valor, label: `${MESES_PT[m]}/${ano}` });
  }
  return opcoes;
}

export async function getClientes(): Promise<ClienteAdmin[]> {
  const clientes = await prisma.cliente.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { pedidos: true } } },
  });
  return clientes.map((c) => ({
    id: c.id,
    nome: c.nome,
    telefone: c.telefone,
    bloqueado: c.bloqueado,
    qtdPedidos: c._count.pedidos,
  }));
}
