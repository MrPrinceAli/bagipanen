import type { StaticImageData } from "next/image";
import demak from "@/public/hero/demak.jpg";
import dieng from "@/public/hero/dieng.jpg";
import karo from "@/public/hero/karo.jpg";
import kulonprogo from "@/public/hero/kulonprogo.jpg";
import lombok from "@/public/hero/lombok.jpg";
import nganjuk from "@/public/hero/nganjuk.jpg";
import sidrap from "@/public/hero/sidrap.jpg";
import tanahlaut from "@/public/hero/tanahlaut.jpg";

/**
 * Foto sampul beresolusi tinggi untuk latar hero beranda.
 *
 * Sampul yang dipakai kartu proyek diunggah ke IPFS pada lebar 1.280 px, cukup
 * untuk kartu tetapi lembek ketika direntangkan sebagai latar penuh layar di
 * monitor beraskara tinggi. Salinan 2.560 px ini hidup di repo supaya hero-nya
 * tajam tanpa harus mengunggah ulang metadata kampanye ke chain.
 *
 * Sumbernya sama persis dengan sampul IPFS-nya (Wikimedia Commons, lihat
 * docs/demo-photos/SUMBER.md), hanya tidak diperkecil.
 */
const HD: Record<string, StaticImageData> = {
  "0xd880139c524932250a89f37b05e5f1607fd901ec": nganjuk,
  "0x6e55404560b82eec9548ae645382ab93280fcb8b": karo,
  "0x442ea9d7ffbdf16fe0f2bd1f62f25555c43d1bdc": kulonprogo,
  "0x04be743a5271de7132859bead9fcf2a0f58597cd": lombok,
  "0xd2cf6f942c33be09ced219ac8413653935a52219": sidrap,
  "0x2e67fb4a9349a73f5a82bcb5751ddf370f5891f9": dieng,
  "0xe9f65054880f9b63c06736030c99f8d2fde1722e": tanahlaut,
  "0x0f31dcafb0770788a05ca2820d3fe07b2690eb47": demak,
};

/** Foto HD untuk satu kampanye, atau undefined kalau belum ada salinannya. */
export function heroPhoto(address: string): StaticImageData | undefined {
  return HD[address.toLowerCase()];
}
