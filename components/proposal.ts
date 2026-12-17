export type Proposal = {
  company: string;
  email: string;
  type: string;
  budget: string;
  message: string;
};

export function mailFields(proposal: Proposal) {
  const { company, email, type, budget, message } = proposal;
  return {
    name: company,
    email,
    formato: type,
    message,
    ...(budget && { Orçamento: budget }),
    _subject: "Parceria • " + type + " • " + company,
    _template: "table",
    _honey: "",
  };
}

export function acceptedByProvider(result: { success?: unknown; message?: string } | null) {
  return (result?.success === "true" || result?.success === true) &&
    !/activate|activation|confirm your email/i.test(result.message ?? "");
}
