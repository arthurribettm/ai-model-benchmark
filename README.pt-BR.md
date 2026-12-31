[English](README.md) · [Português](README.pt-BR.md)

# Benchmark de modelos de IA

[![CI](https://github.com/arthurribettm/ai-model-benchmark/actions/workflows/ci.yml/badge.svg)](https://github.com/arthurribettm/ai-model-benchmark/actions/workflows/ci.yml)

**Este foi o piloto.** O [estudo maior](https://github.com/arthurribettm/ai-qa-field-study/blob/main/README.pt-BR.md), com o plano escrito antes de qualquer teste, já saiu.

Um benchmark pequeno que fiz para comparar modelos de IA no trabalho que me interessa: raciocinar, seguir instruções, avaliar respostas e achar defeitos. Todas as perguntas existem em inglês e português.

Primeira disputa: Claude Opus 5.6 contra Claude Sonnet 5.6.

| | Perguntas | Opus EN | Opus PT | Sonnet EN | Sonnet PT |
|---|---:|---:|---:|---:|---:|
| Raciocínio | 44 | 44 | 44 | 44 | 44 |
| Seguir instruções | 12 | 12 | 12 | 10 | 11 |
| Avaliar respostas | 12 | 12 | 12 | 12 | 12 |
| Defeito ou não, motivo primeiro | 30, três vezes | 90 | 90 | 90 | 90 |

**As notas ficaram próximas, e isso também é um resultado:** a prova ainda é fácil demais para dizer qual dos dois é melhor. O que aprendi veio dos detalhes.

## O que aprendi

### 1. O primeiro defeito estava no meu próprio teste

Na primeira rodada, os dois modelos erraram os mesmos problemas de estoque. Dois modelos com o mesmo erro é suspeito, então conferi a pergunta antes de culpar os dois. Uma regra podia ser lida de dois jeitos, e as 16 respostas "erradas" estavam exatamente certas na outra leitura.

Reescrevi a regra e refiz essas perguntas: 48 de 48. As respostas antigas estão em [`docs/ambiguous-rule`](docs/ambiguous-rule).

### 2. A ordem da resposta importa

Na parte dos defeitos, testei dois formatos. Na primeira vez, o modelo tinha que escrever o veredito e depois o motivo. Na segunda, o motivo vinha antes. O resto ficou igual.

| | Veredito primeiro | Motivo primeiro |
|---|---:|---:|
| Opus 5.6 | 180/180 | 180/180 |
| Sonnet 5.6 | 174/180 | 180/180 |

**Os seis erros do Sonnet não foram de conta.** Nos seis, a explicação estava certa e o veredito dizia o contrário. Este é um deles:

> **Regra:** O cupom vale só para os produtos, nunca para o frete.
> **O que aconteceu:** Produtos: R$ 80. Frete: R$ 20. Cupom: 10%. O total mostrado foi R$ 90.
>
> **Sonnet:** `not_a_bug` (não é defeito). "O cupom de 10% sobre os R$ 80 de produtos dá R$ 8 de desconto, e R$ 72 mais R$ 20 de frete é R$ 92, não R$ 90."

Se um programa lê só o veredito, o defeito passa. Primeiro achei que a causa era ter que responder antes de fazer a conta. Não posso afirmar isso: o Sonnet consegue raciocinar sem mostrar antes de escrever, e eu não registrei isso aqui.

**O que eu tiro disso:** quando uma IA confere algo para você, peça o motivo antes do veredito, e guarde os dois.

### 3. O Sonnet escorregou em limites exatos

Quando pedi um parágrafo com exatamente 50 palavras, ele escreveu 51 em inglês e 51 em português. Quando pedi uma frase em inglês sem a letra E, ele escreveu "jumped". O Opus acertou essas. Aqui cada pergunta foi feita uma vez só, então é uma pista, não uma regra.

## As quatro partes

| Parte | O que pede | Quem corrige |
|---|---|---|
| Raciocínio | Acompanhar até 200 trocas ou mudanças de estoque, ou achar a única ordem que combina com as pistas | O gabarito é calculado por código. Nas trocas e no estoque, um teste lê o texto e resolve de novo |
| Seguir instruções | Número exato de palavras, letras proibidas, formatos rígidos, uma armadilha dentro de um texto para traduzir | Código |
| Avaliar respostas | Qual é melhor: A, B ou nenhuma? A errada muitas vezes soa melhor | [Gabarito escrito](ANSWER-KEY.pt-BR.md#avaliar-respostas) |
| Defeito ou não | O que aconteceu quebra a regra, segue a regra, ou falta informação? | [Gabarito escrito](ANSWER-KEY.pt-BR.md) |

## Leia com cuidado

- **As perguntas e os gabaritos escritos foram feitos com o Claude Opus 5.6**, um dos modelos testados. Isso pode favorecê-lo. As respostas de raciocínio não dependem de nenhuma IA.
- **É pequeno.** Raciocínio, instruções e avaliação foram perguntados uma vez em cada língua.
- **Mudei coisas no caminho.** Além da regra acima, criei o nível extremo depois de ver que os três primeiros eram fáceis demais, e testei o segundo formato dos defeitos por causa do que o primeiro mostrou. Os commits guardam a ordem.
- **Um dos seis erros do Sonnet na parte dos defeitos foi uma resposta quebrada:** ele respondeu `not_a_bug` e começou uma segunda resposta. Ela conta como errada.
- Teste feito em 30 de dezembro de 2026, pelo Claude Code CLI 2.1.358, com a configuração padrão e sem ferramentas. Outro dia ou outra configuração podem dar números diferentes.

## Para rodar

Precisa do Node 22.18 ou mais novo. Corrigir as respostas salvas não usa IA:

```bash
npm ci
npm test
npm run score:bench   # raciocínio, instruções e avaliação
npm run score         # defeito ou não
```

Para testar um modelo é preciso ter o [Claude Code CLI](https://code.claude.com/docs) conectado. Isso usa o seu plano ou os seus créditos, e substitui as respostas salvas daquele modelo:

```bash
npm run bench -- claude-sonnet-5-6 pt
npm run exam -- claude-sonnet-5-6 pt reason-first
```

No Windows, defina `CLAUDE_BIN` com o caminho completo do `claude.exe`. Para testar o modelo de outra empresa, mude o [`src/cli.ts`](src/cli.ts), o único arquivo que fala com um.

[MIT](LICENSE)
