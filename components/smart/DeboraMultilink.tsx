/* eslint-disable @next/next/no-img-element */
import type { SmartBusiness } from "../../lib/smart-business";
import styles from "./DeboraMultilink.module.css";
import DeboraBackground from "./DeboraBackground";

export default function DeboraMultilink({ business }: { business: SmartBusiness }) {
  const phone = business.whatsappNumber?.replace(/\D/g, "") ?? "";
  const whatsapp = (message: string) => /^55\d{10,11}$/.test(phone) ? "https://wa.me/" + phone + "?text=" + encodeURIComponent("Olá, Débora! " + message) : null;
  const safe = (value: string | null) => { try { const u = new URL(value ?? ""); return u.protocol === "https:" ? u.href : null; } catch { return null; } };
  const photo = business.logoUrl && /^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(business.logoUrl) && business.logoUrl.length < 100000 ? business.logoUrl : safe(business.logoUrl);
  const links = [
    ["Agende uma visita", "Gostaria de agendar uma visita ao escritório."],
    ["Quero conquistar meu imóvel", "Gostaria de conversar sobre consórcio de imóveis."],
    ["Quero conquistar meu carro", "Gostaria de conversar sobre consórcio de veículos."],
    ["Quero conquistar minha moto", "Gostaria de conversar sobre consórcio de motos."],
    ["Conhecer outras modalidades", "Gostaria de conhecer outras modalidades de consórcio."],
    ["Fale comigo pelo WhatsApp", "Gostaria de conhecer as opções disponíveis."]
  ];
  return <main className={styles.page}><DeboraBackground /><div className={styles.shell}>
    <header className={styles.header}>
      {photo ? <img className={styles.photo} src={photo} alt="Débora Nascimento" width={112} height={112}/> : <div className={styles.photo} aria-hidden="true">DN</div>}
      <h1>{business.name}</h1><p>Atendimento comercial</p>
      <p>{business.shortDescription ?? "Vamos conversar sobre seus planos e suas próximas conquistas?"}</p>
      {safe(business.instagramUrl) && <a href={safe(business.instagramUrl)!} target="_blank" rel="noopener noreferrer">Instagram</a>}
    </header>
    <nav aria-label="Opções de atendimento" className={styles.links}>
      {links.map(([label,message],i)=>{const href=whatsapp(message);return href ? <a key={label} className={i===0?styles.featured:styles.link} href={href} target="_blank" rel="noopener noreferrer">{label}<span aria-hidden="true">›</span></a>:null;})}
      {safe(business.mapsUrl) && <a className={styles.link} href={safe(business.mapsUrl)!} target="_blank" rel="noopener noreferrer"><span>Como chegar ao escritório{business.address && <small style={{display:"block",fontWeight:400,fontSize:12,marginTop:4}}>{business.address}</small>}</span><span aria-hidden="true">›</span></a>}
    </nav>
    <footer className={styles.footer}><p>A contemplação ocorre por sorteio ou lance, conforme as regras do grupo. Consulte a administradora, taxas e condições antes de contratar.</p><p>TopLink · Alysson Tech</p></footer>
  </div></main>;
}
