# Medição do site (Google Analytics 4)

Propriedade GA4 `G-89NF5VV9NW`. Só mede em produção, nas páginas públicas e depois do aceite no aviso de cookies.

## O que queremos decidir
1. Qual página, público e botão trazem mais conversas no WhatsApp?
2. Qual aula ou curso as pessoas olham e escolhem? Qual elas olham e não escolhem?
3. Que dúvida aparece antes da conversa?
4. O link da bio leva ao catálogo ou direto ao WhatsApp?
5. De onde vêm as visitas que viram conversa?

## Eventos
| Evento | Quando | Parâmetros |
|---|---|---|
| `page_view` | automático | os do GA4 |
| `whatsapp_click` (**evento principal**) | toque em um botão de WhatsApp das landings, do catálogo ou da bio | `placement`, `offer`, `offer_price` |
| `view_item` | cartão de aula ou curso fica 1 s no meio da tela | `items`, `currency`, `offer` (um evento por opção do cartão) |
| `select_item` | toque no botão daquele cartão | `items`, `item_list_id`, `offer` |
| `bio_link_click` | toque em um link de `/links` | `link_id`: catálogo, `comecar`, `ja_danca`, `roots`, trajetória e Instagram |
| `section_view` | seção com `id` fica 1 s no meio da tela | `section` |
| `detail_open` | abre uma dúvida do catálogo (a primeira nasce aberta e só conta se for reaberta) ou toca em uma das quatro frases das landings | `detail`: `duvida-*` no catálogo, `objecao-1` a `objecao-4` nas landings |
| `faq_open` | abre uma dúvida das landings | `question` |

Nas landings, o botão dentro da resposta de cada frase usa `placement` `doubt_1` a `doubt_4`: assim dá para comparar qual frase as pessoas tocam (`detail_open`) e qual vira conversa (`whatsapp_click`). As frases são diferentes em cada página, então leia sempre junto com `audience`.

Em todos os eventos do site vão também `page_type` (`landing`, `bio`, `catalogo`) e, nas landings, `audience` (`iniciante`, `ja_danca`, `roots`).

`view_item` e `select_item` são nomes recomendados pelo Google e preenchem os relatórios de itens. O preço vem do painel. Se o texto do painel não for um valor simples, o preço fica de fora.

## O que o clique não prova
`whatsapp_click` é intenção: o Google não sabe se a mensagem foi enviada nem se a aula foi marcada. Por isso ele não leva `value` (não é receita), e não usamos `generate_lead` nem `purchase` aqui. Quando houver registro de aulas marcadas, o passo seguinte é enviar `qualify_lead` e `close_convert_lead`, com base no que Priscilla confirmar.

## Privacidade
- Antes do aceite, nada é carregado nem guardado. Recusou, continua desligado.
- Com a conta de anúncios configurada, o aceite libera medir o resultado dos anúncios. Anúncio personalizado (remarketing) continua negado: para usar, é preciso mudar o aviso e a política antes.
- Mudou o que o aviso pede? Mude o número em `CONSENT_KEY` (`lib/consent.ts`), para perguntar de novo.
- Nome, telefone e o texto da mensagem nunca entram nos eventos. Painel, agendamento e propostas ficam fora.

## Google Ads
- Variáveis de produção na Vercel: `NEXT_PUBLIC_GOOGLE_ADS_ID` (`AW-...`) e `NEXT_PUBLIC_GOOGLE_ADS_WHATSAPP_LABEL` (rótulo da conversão "Clique no WhatsApp"). São públicas. Sem as duas, nada de Ads é carregado.
- Cada `whatsapp_click` envia também a conversão. No Ads, o `whatsapp_click` importado do GA4 só pode ser secundário, para não contar em dobro.
- O clique do anúncio (`gclid`) é mantido quando a pessoa aceita só na segunda página.
- Páginas de destino: `/` para quem nunca dançou, `/evolua-no-forro` para quem já dança e `/forro-roots` para roots. `/links` e `/catalogo` são `noindex` e não devem ser destino de anúncio.

## Links de divulgação
Use sempre minúsculas:

| Onde | Endereço |
|---|---|
| Bio do Instagram | `/links?utm_source=instagram&utm_medium=bio&utm_campaign=link_bio` |
| Story | `/catalogo?utm_source=instagram&utm_medium=story&utm_campaign=<assunto>` |
| Perfil da Empresa | `/?utm_source=google&utm_medium=organic&utm_campaign=perfil_da_empresa` |

A origem é mantida mesmo quando a pessoa só aceita na segunda página. Não use UTM em links entre páginas do próprio site.

## Ao criar uma página ou botão
1. Página pública nova: incluir em `PUBLIC_PATHS` (`lib/google-analytics.ts`) e em `PAGE_CONTEXT` (`lib/analytics.ts`).
2. Domínio novo: incluir em `PRODUCTION_HOSTS`.
3. Botão do catálogo: criar em `content/catalog-contact.ts`, com texto e mensagem próprios. Um teste barra repetição.
4. Parâmetro novo: cadastrar como dimensão personalizada no GA4, senão não aparece nos relatórios.
