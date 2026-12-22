"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import { uploadFotoProduto, removerFotoProduto } from "../foto-actions";
import { useAdminToast } from "./admin-ui";

interface Props {
  produtoId: string;
  fotoAtual: string | null;
}

/**
 * Upload de foto de produto para o Supabase Storage.
 * Aceita PNG, JPEG e WEBP. Mostra preview antes de salvar.
 */
export function FotoUpload({ produtoId, fotoAtual }: Props) {
  const { toast } = useAdminToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const [fileComprimido, setFileComprimido] = useState<File | null>(null);

  function comprimirImagem(file: File): Promise<File> {
    return new Promise((resolve) => {
      const img = document.createElement("img");
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        const MAX = 800;
        let { width, height } = img;
        if (width > MAX || height > MAX) {
          if (width > height) {
            height = Math.round((height * MAX) / width);
            width = MAX;
          } else {
            width = Math.round((width * MAX) / height);
            height = MAX;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d")!.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => resolve(new File([blob!], file.name, { type: "image/jpeg" })),
          "image/jpeg",
          0.85,
        );
      };
      img.src = url;
    });
  }

  function onSelectFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErro(null);
    comprimirImagem(file).then((comprimido) => {
      setFileComprimido(comprimido);
      setPreview(URL.createObjectURL(comprimido));
    });
  }

  function salvar() {
    if (!fileComprimido) return;
    const fd = new FormData();
    fd.append("id", produtoId);
    fd.append("foto", fileComprimido);

    startTransition(async () => {
      const res = await uploadFotoProduto(fd);
      if (res.erro) {
        setErro(res.erro);
        toast.error(res.erro);
      } else {
        setPreview(null);
        setFileComprimido(null);
        if (inputRef.current) inputRef.current.value = "";
        toast.success("Foto atualizada com sucesso.");
      }
    });
  }

  function remover() {
    const fd = new FormData();
    fd.append("id", produtoId);
    startTransition(async () => {
      const res = await removerFotoProduto(fd);
      if (res.erro) {
        setErro(res.erro);
        toast.error(res.erro);
      } else {
        toast.success("Foto removida.");
      }
    });
  }

  const fotoExibida = preview ?? fotoAtual;

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-neutral-200/80 bg-white p-5 shadow-xs">
      <div>
        <h2 className="text-sm font-semibold text-neutral-900">
          Foto do produto
        </h2>
        <p className="text-xs text-neutral-500">
          PNG, JPEG ou WEBP · máx. 5 MB · recomendado 400×400 px
        </p>
      </div>

      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        {fotoExibida ? (
          <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-xl border border-neutral-200 bg-[#fdf1f0]">
            <Image
              src={fotoExibida}
              alt="Foto do produto"
              fill
              className="object-contain p-2"
              sizes="128px"
              unoptimized={!!preview}
            />
          </div>
        ) : (
          <div className="flex h-32 w-32 shrink-0 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-neutral-300 bg-neutral-50 text-neutral-400">
            <span className="material-symbols-outlined text-[28px]">
              add_photo_alternate
            </span>
            <span className="text-[11px]">Sem foto</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-xs font-medium text-neutral-700 transition hover:bg-neutral-50">
            <span className="material-symbols-outlined text-[16px]">
              upload
            </span>
            {fotoAtual || preview ? "Trocar foto" : "Selecionar foto"}
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={onSelectFile}
            />
          </label>

          {preview ? (
            <button
              type="button"
              onClick={salvar}
              disabled={pending}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-primary/90 disabled:opacity-60"
            >
              {pending ? "Salvando..." : "Salvar foto"}
            </button>
          ) : null}

          {fotoAtual && !preview ? (
            <button
              type="button"
              onClick={remover}
              disabled={pending}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-60"
            >
              {pending ? "Removendo..." : "Remover foto"}
            </button>
          ) : null}
        </div>
      </div>

      {erro ? <p className="text-xs font-medium text-red-600">{erro}</p> : null}
    </section>
  );
}
