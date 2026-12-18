import { href, offers, t, type LocaleProps } from "./data";

export function Privacy({ lang }: LocaleProps) {
  const tr = t(lang);
  const contact = href(lang, "contact") + "?type=" + (offers(lang).length + 1);
  return (
    <article className="privacy">
      <p className="eyebrow">David William · Portugal</p>
      <h1>{tr("Privacidade", "Privacy")}<b>.</b></h1>
      <p className="lead">{tr(
        "Sou David William, criador em Ovar, Portugal, e responsável pelos dados deste portfólio.",
        "I’m David William, a creator based in Ovar, Portugal. I’m responsible for the personal data handled through this portfolio.",
      )}</p>
      <h2>{tr("Quando você escreve", "When you get in touch")}</h2>
      <p>{tr(
        "Peço nome ou empresa, e-mail, assunto e mensagem para confirmar o recebimento no idioma escolhido e responder ao seu pedido. O orçamento é opcional. Evite enviar dados sensíveis.",
        "I ask for your name or company, email, subject and message so I can confirm receipt in your chosen language and respond. Budget is optional. Please leave out sensitive information.",
      )}</p>
      <p>{tr(
        "Uso esses dados para preparar propostas a seu pedido, responder a contatos de empresas por interesse legítimo e cumprir obrigações legais de privacidade. Não inscrevo você em listas de marketing.",
        "I use this information to prepare a quote at your request, pursue my legitimate interest in responding to business inquiries and meet legal obligations concerning privacy. I won’t add you to marketing lists.",
      )}</p>
      <h2>{tr("Onde ficam os dados", "Where your data goes")}</h2>
      <p>{tr(
        "A Vercel hospeda o site, processa dados técnicos de conexão e guarda uma cópia privada do formulário em Paris, com expiração em 30 dias. A fila de envio guarda uma referência por até 24 horas. O Google processa os e-mails pelo Gmail. Guardo as conversas separadamente pelo tempo necessário para responder, executar um contrato ou cumprir a lei.",
        "Vercel hosts the site, processes connection data and stores a private copy of the form in Paris, set to expire after 30 days. The delivery queue keeps a reference for up to 24 hours. Google handles email through Gmail. I keep correspondence separately for as long as needed for the inquiry, a contract or legal obligations.",
      )}</p>
      <p>{tr(
        "O Media Kit consulta o GitHub para atualizar os totais públicos dos canais. Essa consulta transmite dados técnicos, como o IP, sem enviar o formulário. O site não usa cookies de publicidade. Os provedores podem processar dados fora do Espaço Econômico Europeu, inclusive nos EUA. Você pode me pedir detalhes sobre as transferências e garantias aplicáveis.",
        "The media kit checks GitHub for public channel totals. GitHub receives technical details such as your IP address. This request contains no form data. The site uses no advertising cookies. Providers may process data outside the European Economic Area, including in the US. You can ask me about transfers and applicable safeguards.",
      )}</p>
      <h2>{tr("Seus direitos", "Your rights")}</h2>
      <p>{tr(
        "Você pode pedir acesso, correção, exclusão, limitação ou portabilidade dos seus dados, quando aplicável, e se opor ao tratamento por interesse legítimo. Use o formulário abaixo ou responda ao e-mail de confirmação. Você também pode apresentar uma reclamação à CNPD em Portugal.",
        "You can request access, correction, erasure, restriction or portability where applicable, and object to processing based on legitimate interests. Use the form linked below or reply to your confirmation email. You can also lodge a complaint with Portugal’s data protection authority, the CNPD.",
      )}</p>
      <div className="actions">
        <a href={contact}>{tr("Solicitar atendimento", "Make a privacy request")} ↗</a>
        <a href="https://www.cnpd.pt/cidadaos/direitos/">CNPD ↗</a>
        <a href="https://vercel.com/legal/privacy-policy">Vercel ↗</a>
        <a href="https://policies.google.com/privacy">Google ↗</a>
        <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement">GitHub ↗</a>
      </div>
    </article>
  );
}
