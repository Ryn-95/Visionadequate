"use client";

import { motion } from "framer-motion";
import { ArrowRight, Trash2, Calendar, Video, User, Building2, Mail, Phone, Plus, Download, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { Header } from "@/components/ui/Header";
import { Footer } from "@/components/ui/Footer";
import { formatEuro, quoteTotals } from "@/lib/pricing";
const DAY_MS = 86_400_000;

function parseCalendarDay(value: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const time = Date.parse(`${value}T00:00:00Z`);
  if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== value) return null;
  return time;
}

function quoteDuration(start: string, end: string): { days: number; error: string | null } {
  if (!start && !end) return { days: 1, error: null };
  if (!start || !end) return { days: 1, error: "Renseignez les deux dates ou laissez-les toutes les deux vides." };
  const first = parseCalendarDay(start);
  const last = parseCalendarDay(end);
  if (first === null || last === null) return { days: 1, error: "Vérifiez les dates de location." };
  if (last < first) return { days: 1, error: "La date de fin doit être égale ou postérieure à la date de début." };
  return { days: Math.round((last - first) / DAY_MS) + 1, error: null };
}

export default function Devis() {
  const [step, setStep] = useState(1);
  const { items, removeItem } = useCart();
  const [handoff, setHandoff] = useState<"pdf" | "whatsapp" | null>(null);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [pdfError, setPdfError] = useState("");
  const [copyStatus, setCopyStatus] = useState("");

  // Form state
  const [formData, setFormData] = useState({
    dateDebut: "",
    dateFin: "",
    type: "",
    nom: "",
    societe: "",
    email: "",
    telephone: ""
  });

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "Non précisé";
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' });
  };

  const { days: daysCount, error: dateError } = quoteDuration(formData.dateDebut, formData.dateFin);
  const { total, fees } = quoteTotals(items, daysCount);
  const canPrepare = items.length > 0 && !dateError;

  const getRecap = () => {
    const lines = ["Bonjour Vision Adéquate, je souhaite vous transmettre une demande de devis.", ""];
    if (formData.nom.trim()) lines.push(`Nom : ${formData.nom.trim()}`);
    if (formData.societe.trim()) lines.push(`Société : ${formData.societe.trim()}`);
    if (formData.email.trim()) lines.push(`Email : ${formData.email.trim()}`);
    if (formData.telephone.trim()) lines.push(`Téléphone : ${formData.telephone.trim()}`);
    if (formData.dateDebut && formData.dateFin) {
      lines.push(`Dates : du ${formatDate(formData.dateDebut)} au ${formatDate(formData.dateFin)}`);
    } else {
      lines.push("Dates à préciser (estimation sur 1 jour).");
    }
    if (formData.type) lines.push(`Production : ${formData.type}`);
    lines.push("", "Matériel sélectionné :");
    items.forEach(item => lines.push(`- ${item.quantity} × ${item.brand} ${item.model}`));
    lines.push("", `Total estimé (${daysCount} jour${daysCount > 1 ? "s" : ""}) : ${formatEuro(total)} €`,
      `Dont ${formatEuro(fees)} € de frais d’agence inclus.`, "", "Merci !");
    return lines.join("\n");
  };

  const whatsappUrl = `https://wa.me/33666737410?text=${encodeURIComponent(getRecap())}`;
  const emailUrl = `mailto:contact.visionadequate@gmail.com?subject=${encodeURIComponent("Nouvelle demande de devis - " + (formData.societe || formData.nom || "Client"))}&body=${encodeURIComponent(getRecap())}`;

  const copyRecap = async () => {
    try {
      await navigator.clipboard.writeText(getRecap());
      setCopyStatus("Récapitulatif copié. Collez-le dans votre message puis envoyez-le.");
    } catch {
      setCopyStatus("Copiez manuellement le récapitulatif ci-dessous.");
    }
  };

  const prepareWhatsApp = () => {
    setHandoff("whatsapp");
    setCopyStatus("");
    setStep(3);
  };

  const handleGenerateDevis = async () => {
    if (!canPrepare || generatingPdf) return;
    setGeneratingPdf(true);
    setPdfError("");
    try {
    // Dynamically import jsPDF and autoTable to avoid SSR issues
    const jsPDF = (await import("jspdf")).default;
    const autoTable = (await import("jspdf-autotable")).default;

    const doc = new jsPDF();
    
    // Convert logo image to base64 (logo is black on transparent — drawn on a white background for the PDF)
    const logoUrl = '/assets/RYN/LOGO NOIR ,BLANC, ROUGE/58959_VISION ADEQUATE_AK-01.png';
    const logoImg = new Image();
    const logoLoaded = await new Promise<boolean>((resolve) => {
      const timeout = window.setTimeout(() => resolve(false), 3500);
      logoImg.onload = () => { window.clearTimeout(timeout); resolve(true); };
      logoImg.onerror = () => { window.clearTimeout(timeout); resolve(false); };
      logoImg.src = logoUrl;
    });

    if (logoLoaded) {
      const canvas = document.createElement('canvas');
      canvas.width = logoImg.width;
      canvas.height = logoImg.height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(logoImg, 0, 0);
      }
      const logoBase64 = canvas.toDataURL('image/png');

      // Add Company Logo/Header
      doc.addImage(logoBase64, 'PNG', 14, 14, 22, 22 * (logoImg.height / logoImg.width));
    }

    doc.setFontSize(22);
    doc.text("VISION ADEQUATE", 46, 25);
    doc.setFontSize(10);
    doc.text("95140 Garges-lès-Gonesse, France", 46, 32);
    doc.text("contact.visionadequate@gmail.com", 46, 37);

    // Add Client Info
    doc.setFontSize(14);
    doc.text("DEMANDE DE DEVIS", 14, 60);
    doc.setFontSize(10);
    doc.text(`Nom : ${formData.nom || "Non précisé"}`, 14, 70);
    doc.text(`Société : ${formData.societe || "Non précisé"}`, 14, 76);
    doc.text(`Email : ${formData.email || "Non précisé"}`, 14, 82);
    doc.text(`Téléphone : ${formData.telephone || "Non précisé"}`, 14, 88);
    
    doc.text(`Date de début : ${formatDate(formData.dateDebut)}`, 120, 70);
    doc.text(`Date de fin : ${formatDate(formData.dateFin)}`, 120, 76);
    doc.text(`Type de production : ${formData.type || "Non précisé"}`, 120, 82);

    // Add Table
    const tableColumn = ["Description", "Marque", "Quantité", "Prix unitaire / jour", "Total / jour"];
    const tableRows = items.map(item => [
      item.model,
      item.brand,
      item.quantity.toString(),
      `${item.pricePerDay} €`,
      `${item.pricePerDay * item.quantity} €`
    ]);

    autoTable(doc, {
      startY: 100,
      head: [tableColumn],
      body: tableRows,
      theme: 'grid',
      headStyles: { fillColor: [17, 17, 17] }
    });

    const finalY = (doc as any).lastAutoTable.finalY || 100;
    
    const durationText = daysCount === 1 ? "1 jour" : daysCount + " jours";
    const rightEdge = 196;
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text(`Total estimé (${durationText}) : ${formatEuro(total)} €`, rightEdge, finalY + 15, { align: "right" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.text(`Dont ${formatEuro(fees)} € de frais d’agence inclus`, rightEdge, finalY + 23, { align: "right" });

    // Mention TVA Non applicable
    doc.setFontSize(10);
    doc.setTextColor(255, 0, 0); // Le rouge
    doc.text("TVA NON APPLICABLE, ART 293 B DU CGI", 14, finalY + 45);
    doc.setTextColor(0, 0, 0); // Reset color

    // Prepare the PDF locally. An email draft is never proof of delivery.
    doc.save(`Devis_Vision_Adequate_${formData.nom || "Client"}.pdf`);
    setHandoff("pdf");
    setCopyStatus("");
    setStep(3);
    } catch {
      setPdfError("Le PDF n’a pas pu être généré. Réessayez ou utilisez WhatsApp.");
    } finally {
      setGeneratingPdf(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F4F0] text-[#111] font-sans selection:bg-[#111] selection:text-white">
      <Header variant="default" />

      <main className="pt-[72px] md:pt-[96px] flex flex-col md:flex-row min-h-[calc(100vh-72px)] md:min-h-[calc(100vh-96px)]">
        
        {/* COLONNE GAUCHE - Récapitulatif Matériel */}
        <div className="w-full md:w-1/2 border-r border-[#111] flex flex-col">
          <div className="p-8 md:p-12 border-b border-[#111]">
            <h1 className="text-4xl lg:text-6xl font-black tracking-tighter uppercase leading-[0.95]">
              Devis de <br/> location.
            </h1>
            <p className="text-sm leading-relaxed mt-5 text-neutral-700">
              Sélectionnez vos équipements et vos dates pour obtenir une estimation, frais d’agence inclus. Pour réserver, transmettez votre demande par e-mail ou WhatsApp.
            </p>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {items.length === 0 ? (
              <div className="p-12 text-center text-[#666] text-sm font-bold uppercase tracking-widest">
                Votre sélection est vide.
                <div className="mt-6 normal-case tracking-normal">
                  <Link className="underline underline-offset-4" href="/catalogue">Choisir mon matériel</Link>
                  <span className="block my-3">ou</span>
                  <Link className="underline underline-offset-4" href="/tarifs#demande-devis">Demander un devis photo ou vidéo</Link>
                </div>
              </div>
            ) : (
              items.map((item) => (
                <div key={item.id} className="flex border-b border-[#111] group">
                  <div className="w-32 md:w-48 aspect-square border-r border-[#111] bg-[#EBEBE6] flex items-center justify-center p-6">
                    <img src={item.imageUrl} alt={item.model} decoding="async" className="w-full h-full object-contain mix-blend-multiply" />
                  </div>
                  <div className="p-6 md:p-8 flex-1 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="text-[10px] font-bold text-[#666] uppercase tracking-[0.2em] mb-2">{item.brand}</div>
                        <div className="text-2xl font-black uppercase tracking-tight">{item.model} {item.quantity > 1 ? `(x${item.quantity})` : ''}</div>
                      </div>
                      <button onClick={() => { removeItem(item.id); if (step === 3) setStep(2); }} disabled={generatingPdf} aria-label={`Retirer ${item.model}`} className="text-[#888] hover:text-[#111] transition-colors disabled:opacity-50">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="text-right mt-4">
                      <div className="font-black text-2xl">{formatEuro(item.pricePerDay * item.quantity)}€</div>
                      <div className="text-[9px] font-bold text-[#666] uppercase tracking-widest mt-1">/ Jour</div>
                    </div>
                  </div>
                </div>
              ))
            )}
            
            <Link href="/catalogue" className="flex items-center justify-center gap-2 w-full p-8 text-center text-[10px] font-bold text-[#666] hover:text-[#111] uppercase tracking-[0.2em] transition-colors">
              <Plus className="w-3 h-3" /> Ajouter un équipement
            </Link>
          </div>
        </div>

        {/* COLONNE DROITE - Formulaire Blueprint */}
        <div className="w-full md:w-1/2 flex flex-col bg-[#111] text-white">
          <div className="p-8 md:p-12 border-b border-[#333]">
            <div className="flex items-center gap-8 text-[10px] font-bold uppercase tracking-[0.2em] text-[#666]">
              <span className={step >= 1 ? "text-white" : ""}>01. Projet</span>
              <span className="w-4 h-[1px] bg-[#333]"></span>
              <span className={step >= 2 ? "text-white" : ""}>02. Détails</span>
              <span className="w-4 h-[1px] bg-[#333]"></span>
              <span className={step >= 3 ? "text-white" : ""}>03. Envoi</span>
            </div>
          </div>

          <div className="flex-1 p-8 md:p-12">
            {step === 1 && (
              <motion.div initial={false} animate={{ opacity: 1 }} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <label htmlFor="quote-date-start" className="flex items-center gap-2 text-[10px] font-bold text-[#888] uppercase tracking-[0.2em] mb-4"><Calendar className="w-3 h-3" /> Date de début</label>
                    <input 
                      type="date"
                      id="quote-date-start"
                      aria-invalid={Boolean(dateError)}
                      aria-describedby={dateError ? "quote-date-error" : undefined}
                      value={formData.dateDebut}
                      onChange={e => setFormData({...formData, dateDebut: e.target.value})}
                      className="w-full bg-transparent border-b border-[#333] py-3 text-sm font-bold uppercase tracking-widest text-white placeholder:text-[#555] focus:outline-none focus:border-white transition-colors cursor-pointer appearance-none [&::-webkit-calendar-picker-indicator]:invert" 
                    />
                  </div>
                  <div>
                    <label htmlFor="quote-date-end" className="flex items-center gap-2 text-[10px] font-bold text-[#888] uppercase tracking-[0.2em] mb-4"><Calendar className="w-3 h-3" /> Date de fin</label>
                    <input 
                      type="date"
                      id="quote-date-end"
                      min={formData.dateDebut || undefined}
                      aria-invalid={Boolean(dateError)}
                      aria-describedby={dateError ? "quote-date-error" : undefined}
                      value={formData.dateFin}
                      onChange={e => setFormData({...formData, dateFin: e.target.value})}
                      className="w-full bg-transparent border-b border-[#333] py-3 text-sm font-bold uppercase tracking-widest text-white placeholder:text-[#555] focus:outline-none focus:border-white transition-colors cursor-pointer appearance-none [&::-webkit-calendar-picker-indicator]:invert" 
                    />
                  </div>
                </div>
                {dateError && <p id="quote-date-error" role="alert" className="text-sm text-red-300">{dateError}</p>}
                <div>
                  <label className="flex items-center gap-2 text-[10px] font-bold text-[#888] uppercase tracking-[0.2em] mb-4"><Video className="w-3 h-3" /> Type de Production</label>
                  <select 
                    value={formData.type}
                    onChange={e => setFormData({...formData, type: e.target.value})}
                    className="w-full bg-transparent border-b border-[#333] py-3 text-sm font-bold uppercase tracking-widest text-white focus:outline-none focus:border-white transition-colors cursor-pointer appearance-none"
                  >
                    <option value="" className="text-[#111]">SÉLECTIONNER...</option>
                    <option value="Court-métrage" className="text-[#111]">COURT-MÉTRAGE / FICTION</option>
                    <option value="Publicité" className="text-[#111]">PUBLICITÉ / BRAND CONTENT</option>
                    <option value="Clip musical" className="text-[#111]">CLIP MUSICAL</option>
                    <option value="Documentaire" className="text-[#111]">DOCUMENTAIRE</option>
                  </select>
                </div>
                <div className="pt-8">
                  <button 
                    onClick={() => { if (canPrepare) setStep(2); }}
                    disabled={!canPrepare}
                    className="w-full py-5 bg-white text-[#111] text-xs font-bold uppercase tracking-widest hover:bg-gray-200 transition-colors flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Étape suivante <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <label className="flex items-center gap-2 text-[10px] font-bold text-[#888] uppercase tracking-[0.2em] mb-4"><User className="w-3 h-3" /> Nom</label>
                    <input 
                      type="text" 
                      value={formData.nom}
                      onChange={e => setFormData({...formData, nom: e.target.value})}
                      className="w-full bg-transparent border-b border-[#333] py-3 text-sm font-bold uppercase tracking-widest text-white focus:outline-none focus:border-white transition-colors" 
                    />
                  </div>
                  <div>
                    <label className="flex items-center gap-2 text-[10px] font-bold text-[#888] uppercase tracking-[0.2em] mb-4"><Building2 className="w-3 h-3" /> Société / Prod</label>
                    <input 
                      type="text" 
                      value={formData.societe}
                      onChange={e => setFormData({...formData, societe: e.target.value})}
                      className="w-full bg-transparent border-b border-[#333] py-3 text-sm font-bold uppercase tracking-widest text-white focus:outline-none focus:border-white transition-colors" 
                    />
                  </div>
                </div>
                <div>
                  <label className="flex items-center gap-2 text-[10px] font-bold text-[#888] uppercase tracking-[0.2em] mb-4"><Mail className="w-3 h-3" /> Email</label>
                  <input 
                    type="email" 
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    className="w-full bg-transparent border-b border-[#333] py-3 text-sm font-bold uppercase tracking-widest text-white focus:outline-none focus:border-white transition-colors" 
                  />
                </div>
                <div>
                  <label className="flex items-center gap-2 text-[10px] font-bold text-[#888] uppercase tracking-[0.2em] mb-4"><Phone className="w-3 h-3" /> Téléphone</label>
                  <input 
                    type="tel" 
                    value={formData.telephone}
                    onChange={e => setFormData({...formData, telephone: e.target.value})}
                    className="w-full bg-transparent border-b border-[#333] py-3 text-sm font-bold uppercase tracking-widest text-white focus:outline-none focus:border-white transition-colors" 
                  />
                </div>
                <div className="pt-8 flex flex-col md:flex-row gap-4">
                  <button disabled={generatingPdf} onClick={() => setStep(1)} className="px-6 py-5 border border-[#333] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#222] transition-colors">
                    Retour
                  </button>
                  <div className="flex-1 flex flex-col xl:flex-row gap-4">
                    <button
                      onClick={handleGenerateDevis}
                      disabled={!canPrepare || generatingPdf}
                      className="flex-1 py-5 bg-white text-[#111] text-xs font-bold uppercase tracking-widest hover:bg-gray-200 transition-colors flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {generatingPdf ? "Préparation…" : "PDF"} <Download className="w-4 h-4 shrink-0" />
                    </button>
                    {canPrepare && !generatingPdf ? (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={prepareWhatsApp}
                        className="flex-1 py-5 bg-[#25D366] text-[#111] text-xs font-bold uppercase tracking-widest hover:bg-[#1DA851] transition-colors flex items-center justify-center gap-3"
                      >
                        WhatsApp <MessageCircle className="w-4 h-4 shrink-0" />
                      </a>
                    ) : (
                      <button type="button" disabled className="flex-1 py-5 bg-[#25D366] text-[#111] text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-3 opacity-50 cursor-not-allowed">
                        WhatsApp <MessageCircle className="w-4 h-4 shrink-0" />
                      </button>
                    )}
                  </div>
                </div>
                {pdfError && <p role="alert" className="text-sm text-red-300">{pdfError}</p>}
                {!items.length && <p role="alert" className="text-sm text-red-300">Ajoutez au moins un équipement pour préparer votre devis.</p>}
              </motion.div>
            )}

            {step === 3 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex flex-col items-center justify-center text-center space-y-6">
                <div className="w-16 h-16 border-2 border-[#888] rounded-full flex items-center justify-center mb-4">
                  {handoff === "pdf" ? <Download className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
                </div>
                <h2 className="text-3xl font-black uppercase tracking-tighter">
                  {handoff === "pdf" ? "PDF préparé." : "Message WhatsApp préparé."}
                </h2>
                <p className="text-sm font-medium text-[#bbb] max-w-sm">
                  {handoff === "pdf"
                    ? "Ouvrez votre messagerie, joignez le PDF téléchargé et envoyez votre e-mail. Votre sélection est conservée."
                    : "Appuyez sur Envoyer dans WhatsApp pour transmettre votre demande. Si l’application ne s’est pas ouverte, utilisez le bouton ci-dessous. Votre sélection est conservée."}
                </p>
                <p role="status" className="text-xs text-[#bbb]">L’envoi n’est pas encore confirmé par Vision Adéquate.</p>
                <div className="w-full max-w-sm flex flex-col gap-3">
                  {handoff === "pdf" ? (
                    <>
                      <a href={emailUrl} className="px-5 py-4 bg-white text-[#111] text-xs font-bold uppercase tracking-widest hover:bg-gray-200 transition-colors">Ouvrir mon e-mail</a>
                      <button type="button" onClick={handleGenerateDevis} disabled={!canPrepare || generatingPdf} className="px-5 py-4 border border-[#555] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#222] disabled:opacity-50">Télécharger le PDF à nouveau</button>
                    </>
                  ) : (
                    <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="px-5 py-4 bg-[#25D366] text-[#111] text-xs font-bold uppercase tracking-widest hover:bg-[#1DA851] transition-colors">Ouvrir WhatsApp</a>
                  )}
                  <button type="button" onClick={copyRecap} className="px-5 py-4 border border-[#555] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#222] transition-colors">Copier le récapitulatif</button>
                  {copyStatus && <p role="status" className="text-xs text-[#bbb]">{copyStatus}</p>}
                  {copyStatus.startsWith("Copiez manuellement") && <textarea aria-label="Récapitulatif de devis à copier" readOnly value={getRecap()} className="w-full min-h-40 px-3 py-2 bg-[#222] text-white text-sm" />}
                  {pdfError && <p role="alert" className="text-sm text-red-300">{pdfError}</p>}
                  <button type="button" onClick={() => { setStep(2); setCopyStatus(""); setPdfError(""); }} disabled={generatingPdf} className="px-5 py-4 border border-[#555] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#222] disabled:opacity-50">Retour et modifier ma sélection</button>
                </div>
                <Link href="/" className="mt-8 inline-block border-b border-[#555] pb-1 text-[10px] font-bold text-[#888] hover:text-white uppercase tracking-[0.2em] transition-colors">
                  Retour au site
                </Link>
              </motion.div>
            )}

          </div>
          
          {/* Total Bar */}
          {step < 3 && (
            <div className="p-8 md:p-12 border-t border-[#333] flex justify-between items-end">
              <div className="text-[10px] font-bold text-[#888] uppercase tracking-[0.2em]">{dateError ? "Dates à vérifier" : `Estimation (${daysCount} jour${daysCount > 1 ? "s" : ""})`}</div>
              <div className="text-right">
                <div className="font-black text-4xl leading-none">
                  {dateError ? "—" : `${formatEuro(total)}€`}
                </div>
                <div className="text-[10px] font-bold text-[#888] uppercase tracking-widest mt-1">
                  {!dateError && `Dont ${formatEuro(fees)}€ de frais d’agence inclus`}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
