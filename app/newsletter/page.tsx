import NewsletterForm from '@/components/NewsletterForm'
import { PRO_CHECKOUT_URL } from '@/lib/constants'

export const metadata = { title: 'Boletim Nery Journal' }

export default function NewsletterPage() {
  return (
    <>
      <section className="nhero">
        <div className="wrap">
          <h1>Boletim Nery Journal, exclusivo do Pro</h1>
          <p>O Boletim completo, enviado todo dia útil, faz parte do Nery Journal Pro, com filtros por assunto e estado. Oferta de fundadores: R$ 9,99/mês para os 10 primeiros. O site, as notícias e os indicadores continuam grátis.</p>
          <p><a className="btn accent" href={PRO_CHECKOUT_URL} target="_blank" rel="noopener noreferrer">Assinar por R$ 9,99/mês</a></p>
        </div>
      </section>
      <div className="wrap"><NewsletterForm /></div>
    </>
  )
}
