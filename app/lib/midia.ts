import { criarClienteNavegador } from "./supabase";

// Link temporário (1 hora) para um arquivo guardado em um bucket privado.
export async function urlAssinada(bucket: string, caminho: string, segundos = 3600): Promise<string | null> {
  const { data, error } = await criarClienteNavegador().storage.from(bucket).createSignedUrl(caminho, segundos);
  return error ? null : data.signedUrl;
}

// Recorta a foto no centro, em formato quadrado, e reduz para um JPEG leve.
export async function redimensionarFoto(arquivo: File, lado = 400): Promise<Blob> {
  const imagem = await createImageBitmap(arquivo);
  const menor = Math.min(imagem.width, imagem.height);
  const canvas = document.createElement("canvas");
  canvas.width = lado;
  canvas.height = lado;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Sem suporte a imagem");
  ctx.drawImage(imagem, (imagem.width - menor) / 2, (imagem.height - menor) / 2, menor, menor, 0, 0, lado, lado);
  return new Promise((ok, falha) =>
    canvas.toBlob((b) => (b ? ok(b) : falha(new Error("Falha ao gerar a imagem"))), "image/jpeg", 0.85)
  );
}
