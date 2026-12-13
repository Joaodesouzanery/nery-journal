---
name: nj-boletim
description: Monta o boletim do Nery Journal (Construção, Engenharia e Saneamento) no estilo "Market Brief" a partir do que já está no banco (matérias, licitações, indicadores). Use para o boletim diário/semanal e para escolher pautas por palavra-chave.
---
# nj-boletim

Escopo: SÓ Construção, Engenharia e Saneamento no Brasil (Regulação pausada; ANA e ANTT entram quando o assunto é obra). Ver `.claude/agents/_escopo.md`.

## 1. Palavras-chave expandidas (para filtrar `nj_pauta_items`, `nj_licitacoes`, `nj_articles`)
- **Saneamento:** saneamento, esgoto, ETE, ETA, estação de tratamento, adutora, reservatório, SAA, SES, rede coletora, ligação de esgoto, drenagem, macrodrenagem, perdas de água, marco do saneamento, universalização, Sabesp, Copasa, Sanepar, Aegea, BRK, Iguá, Corsan, Cedae.
- **Rodovias/OAE:** rodovia, BR-, SP-, PR-, duplicação, pavimentação, recapeamento, restauração, ponte, viaduto, contorno, travessia, DNIT, DER, concessão rodoviária.
- **Edificações/habitação:** Minha Casa Minha Vida, MCMV, habitação, incorporação, lançamento imobiliário, canteiro, retrofit, hospital, escola, creche.
- **Custos/mercado:** INCC, CUB, Sinapi, cimento, aço, vergalhão, Abramat, CBIC, SindusCon, emprego na construção, Caged.
- **Infra pesada:** ferrovia, metrô, VLT, porto, aeroporto, barragem, contenção de encosta, PAC, PPP, concessão, BNDES.

## 2. Regras de prioridade (ordem)
1. Fonte primária (órgão, empresa, DOU, edital) > veículo. Só 1 veículo e nenhuma primária = não entra.
2. Número forte (R$, km, m³, ligações, prazo) no título.
3. Obra/empresa no Brasil. Notícia estrangeira só se tiver efeito direto aqui.
4. Variedade de UF e de tema (no máximo 2 itens do mesmo tema).
5. Até 7 dias (boletim semanal) ou 24 h (diário).
6. Licitações: valor estimado maior e prazo de proposta mais próximo primeiro.

## 3. Formato de cada item (estilo Market Brief)
```
### <Manchete com o número principal>
**E daí?** <1 frase: o que muda para quem constrói/fornece/contrata>
- <contexto 1: quem, onde, quanto>
- <contexto 2: prazo, próximo passo>
[Ler na fonte](<url primária>) · [Matéria no site](<url NJ>)
```

## 4. Estrutura do boletim
1. Abertura (2 frases) + foto de capa (a de uma matéria do dia com `photo_id` aprovado).
2. Blocos: Licitações da semana · Insumos e custos · Grandes obras · Saneamento · Indicadores (INCC, CUB, Selic, nº de licitações de obra).
3. Rodapé: patrocinador WCR Saneamento (link do LinkedIn da equipe) e contato neryadministrativo@gmail.com.

## 5. Regras fixas
- Sem menção a IA ou a "revisado por editor". Nada de imagem criada pelo Claude.
- Item sem imagem aprovada não vai para a capa.
- Salvar em `docs/newsletter/AAAA-MM-DD.md`.
