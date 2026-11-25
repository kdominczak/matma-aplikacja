/** Rysunek wycięty z PDF arkusza CKE (czarne linie) – zawsze na białym tle, także w ciemnym motywie. */
export default function TaskImage({ src }: { src: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="Rysunek do zadania" className="mx-auto mt-4 w-full max-w-sm rounded-xl bg-white p-2" />
  );
}
