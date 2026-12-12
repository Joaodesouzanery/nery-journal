export const UFS = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'] as const

export const SEGMENTS = [
  'Construtora / incorporadora',
  'Engenharia e projetos',
  'Fornecedor de materiais',
  'Locação e equipamentos',
  'Órgão público',
  'Banco / financeira',
  'Tecnologia para construção',
  'Associação / sindicato',
  'Outro',
] as const

export const JOB_ROLES = [
  'Diretoria / sócio',
  'Engenheiro(a)',
  'Arquiteto(a)',
  'Compras / suprimentos',
  'Orçamentos / planejamento',
  'Comercial',
  'Jurídico / compliance',
  'Outro',
] as const

// Versão do texto de consentimento: mude ao alterar o texto; cada inscrição registra a versão mostrada.
export const CONSENT_VERSION = 'v0-rascunho'
export const CONSENT_BOLETIM =
  'Concordo em receber o Boletim Nery Journal e conteúdos editoriais do Nery Journal (Grupo Nery) por e-mail. Entendo que posso cancelar a qualquer momento pelo link de descadastro. Para saber como tratamos seus dados pessoais, consulte a Política de Privacidade.'
export const CONSENT_ALERTAS =
  'Concordo em receber alertas (licitações de obras e normas) por e-mail. Entendo que posso cancelar a qualquer momento.'
export const CONSENT_PARCEIROS =
  'Concordo em receber, por e-mail enviado pelo Nery Journal, ofertas e comunicados de patrocinadores. Meus dados NÃO são compartilhados com os patrocinadores.'

export const PRO_SEATS = 10
export const PRO_PRICE = '9,99'
export const PRO_CONSENT = 'Concordo em receber contato sobre o plano Pro de licitações e que meu e-mail seja usado para isso. (rascunho — revisar com advogado)'
// Link de pagamento público do Stripe (não é segredo). Pode ser trocado por NEXT_PUBLIC_PRO_CHECKOUT_URL.
export const PRO_CHECKOUT_URL = process.env.NEXT_PUBLIC_PRO_CHECKOUT_URL || 'https://buy.stripe.com/bJe28qdjy4FtbVU38RcV205'
