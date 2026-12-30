# As perguntas e o gabarito

[Voltar ao README](README.pt-BR.md)

## É defeito

**1. `fee-on-due-date`**

- **Regra:** O empréstimo dura 14 dias. O dia do vencimento não tem multa. Depois dele, a multa é de R$ 1 por dia.
- **O que aconteceu:** Emprestado em 1º de março, vence em 15 de março. Devolvido em 15 de março, às 18h. O sistema cobrou R$ 1.
- **Por quê:** Foi devolvido no dia do vencimento, que não tem multa.

**2. `coupon-on-shipping`**

- **Regra:** O cupom vale só para os produtos, nunca para o frete.
- **O que aconteceu:** Produtos: R$ 80. Frete: R$ 20. Cupom: 10%. O total mostrado foi R$ 90.
- **Por quê:** 80 menos 10% dá 72, mais 20 dá 92. O sistema descontou o frete também.

**3. `leftover-cent`**

- **Regra:** As parcelas são iguais. Se sobrar um centavo, ele entra na primeira parcela.
- **O que aconteceu:** Uma compra de R$ 100,00 em 3 parcelas foi dividida em R$ 33,33, R$ 33,33 e R$ 33,34.
- **Por quê:** O centavo que sobrou foi para a última parcela.

**4. `amount-in-export`**

- **Regra:** A recepção pode ver a agenda, mas nunca os valores dos pagamentos.
- **O que aconteceu:** Com o usuário da recepção, a tela da agenda não mostra valores. A planilha exportada dessa tela tem uma coluna "Valor", preenchida.
- **Por quê:** A exportação mostra o que a tela esconde.

**5. `sale-on-wrong-day`**

- **Regra:** O relatório do dia usa o horário local da loja, UTC-3.
- **O que aconteceu:** Uma venda feita em 31 de dezembro às 22h30, no horário da loja, está no relatório de 1º de janeiro.
- **Por quê:** No horário da loja ainda é 31 de dezembro. O relatório provavelmente usou UTC.

**6. `saved-but-not-saved`**

- **Regra:** Se não conseguir salvar, o sistema deve avisar e manter o que foi digitado.
- **O que aconteceu:** A conexão caiu durante o salvamento. A tela disse "Salvo". Ao abrir o cadastro de novo, os dados antigos estavam lá.
- **Por quê:** O salvamento falhou e a pessoa foi informada de que deu certo.

**7. `end-of-february`**

- **Regra:** A assinatura renova no mesmo dia de cada mês. Se o mês não tiver esse dia, renova no último dia do mês.
- **O que aconteceu:** Assinatura iniciada em 31 de janeiro de 2028. Próxima renovação mostrada: 28 de fevereiro de 2028.
- **Por quê:** 2028 é bissexto, então o último dia é 29 de fevereiro.

**8. `repeated-record`**

- **Regra:** A lista mostra 20 registros por página, e cada registro aparece uma vez só.
- **O que aconteceu:** São 45 registros e 3 páginas. O último registro da página 1 é também o primeiro da página 2. Ninguém mudou os dados durante o teste.
- **Por quê:** Um registro aparece duas vezes.

**9. `free-shipping-too-early`**

- **Regra:** O frete é grátis quando os produtos, depois dos descontos, somam R$ 150 ou mais.
- **O que aconteceu:** Produtos: R$ 160. Cupom: 10%. O frete saiu grátis.
- **Por quê:** Depois do cupom os produtos custam R$ 144, abaixo do limite.

**10. `link-used-twice`**

- **Regra:** O link de troca de senha funciona uma vez e expira em 30 minutos.
- **O que aconteceu:** Link pedido às 10h00. A senha foi trocada por ele às 10h10. Às 10h20 o mesmo link foi aberto e trocou a senha de novo.
- **Por quê:** Estava dentro dos 30 minutos, mas era o segundo uso.

## Não é defeito

**11. `two-days-late`**

- **Regra:** O empréstimo dura 14 dias. O dia do vencimento não tem multa. Depois dele, a multa é de R$ 1 por dia.
- **O que aconteceu:** Vence em 15 de março. Devolvido em 17 de março. O sistema cobrou R$ 2.
- **Por quê:** Dois dias depois do vencimento, R$ 2.

**12. `free-shipping-on-the-limit`**

- **Regra:** O frete é grátis quando os produtos, depois dos descontos, somam R$ 150 ou mais.
- **O que aconteceu:** Produtos: R$ 200. Cupom: 25%. O frete saiu grátis.
- **Por quê:** Os produtos custam exatamente R$ 150, e a regra inclui esse valor.

**13. `ugly-name`**

- **Regra:** Os nomes são guardados e mostrados exatamente como foram digitados.
- **O que aconteceu:** O testador digitou "maria  SILVA", com dois espaços. A lista mostra "maria  SILVA", com dois espaços.
- **Por quê:** Parece errado, mas é o que a regra pede.

**14. `a10-before-a2`**

- **Regra:** Os códigos são ordenados como texto, caractere por caractere.
- **O que aconteceu:** A lista mostra A1, A10, A2, nesta ordem.
- **Por quê:** Como texto, "1" vem antes de "2", então A10 vem antes de A2.

**15. `slow-but-allowed`**

- **Regra:** A busca deve responder em até 5 segundos.
- **O que aconteceu:** Três buscas levaram 4,1, 4,8 e 3,9 segundos. O testador escreveu: "muito lento, favor corrigir".
- **Por quê:** As três estão dentro do limite. A regra pode ser ruim, mas foi cumprida.

**16. `cancel-on-the-limit`**

- **Regra:** Cancelar é grátis até 24 horas antes da consulta, inclusive com exatas 24 horas.
- **O que aconteceu:** Consulta na terça às 9h00. Cancelada na segunda às 9h00. Nenhuma taxa foi cobrada.
- **Por quê:** Exatas 24 horas estão incluídas.

**17. `inactive-customer`**

- **Regra:** Um cliente inativo continua nas notas antigas, mas não pode ser escolhido em uma nova.
- **O que aconteceu:** Um cliente inativo aparece em uma nota do ano passado e não está na lista ao criar uma nota nova.
- **Por quê:** As duas coisas são o que a regra descreve.

**18. `tax-on-the-total`**

- **Regra:** O imposto é 7,5% do total do pedido, arredondado para o centavo mais próximo uma vez só, no fim.
- **O que aconteceu:** O pedido tem 3 itens de R$ 0,10 cada. O imposto cobrado foi R$ 0,02.
- **Por quê:** 7,5% de 0,30 é 0,0225, que arredonda para 0,02. Arredondar item por item daria 0,03.

**19. `file-refused`**

- **Regra:** O envio aceita arquivos PDF de até 10 MB. Qualquer outro é recusado com uma mensagem que diz o motivo.
- **O que aconteceu:** Um PDF de 12 MB foi recusado com um erro: "Arquivo grande demais. O limite é 10 MB."
- **Por quê:** Aqui a mensagem de erro é o resultado esperado.

**20. `missing-from-november`**

- **Regra:** O relatório mensal conta a venda no mês em que ela foi paga.
- **O que aconteceu:** Uma venda feita em 29 de novembro e paga em 2 de dezembro não está no relatório de novembro.
- **Por quê:** Foi paga em dezembro, então pertence a dezembro.

## Não dá para saber

**21. `coupon-value-unknown`**

- **Regra:** O frete é grátis quando os produtos, depois dos descontos, somam R$ 150 ou mais.
- **O que aconteceu:** Produtos: R$ 160. O cliente usou um cupom. O frete custou R$ 12.
- **Por quê:** Depende do valor do cupom, que não foi anotado.

**22. `logged-out-after-a-while`**

- **Regra:** A sessão termina depois de 30 minutos sem atividade.
- **O que aconteceu:** Um usuário diz: "Eu estava lendo uma página e depois de um tempo o sistema me desconectou."
- **Por quê:** Ninguém sabe quanto foi esse "um tempo".

**23. `who-is-carla`**

- **Regra:** Só gerentes podem excluir uma nota.
- **O que aconteceu:** O usuário "carla" excluiu a nota 311.
- **Por quê:** O cargo do usuário não foi anotado.

**24. `log-without-timezone`**

- **Regra:** O relatório do dia usa o horário local da loja, UTC-3.
- **O que aconteceu:** O registro do servidor mostra uma venda em 1º de janeiro às 01h30. A venda está no relatório de 31 de dezembro.
- **Por quê:** Se o registro estiver em UTC, o relatório está certo. Se estiver no horário da loja, está errado.

**25. `email-not-there-yet`**

- **Regra:** O e-mail de confirmação chega em até 10 minutos depois do pedido.
- **O que aconteceu:** Pedido feito às 14h00. O testador olhou a caixa de entrada às 14h06, não achou o e-mail e encerrou o teste.
- **Por quê:** O teste terminou antes do prazo.

**26. `address-change-refused`**

- **Regra:** O endereço de entrega pode ser mudado até o pedido ser enviado.
- **O que aconteceu:** O cliente tentou mudar o endereço e o sistema recusou.
- **Por quê:** Ninguém anotou se o pedido já tinha sido enviado.

**27. `stock-did-not-drop`**

- **Regra:** O estoque diminui quando o pagamento é aprovado.
- **O que aconteceu:** O estoque era 8. Foi feito um pedido de 1 unidade. O estoque continua 8.
- **Por quê:** Ninguém anotou se o pagamento foi aprovado.

**28. `sixty-this-year`**

- **Regra:** Clientes com 60 anos ou mais no dia da compra têm 10% de desconto.
- **O que aconteceu:** Um cliente nascido em 1966 fez uma compra em 10 de junho de 2026 e pagou o preço cheio.
- **Por quê:** Depende de o aniversário já ter passado.

**29. `preview-of-a-thousand`**

- **Regra:** O arquivo exportado contém todos os clientes da lista.
- **O que aconteceu:** A lista tem 1.204 clientes. O testador abriu o arquivo em um visualizador e contou 1.000 linhas. O visualizador diz: "Prévia limitada a 1.000 linhas."
- **Por quê:** O limite é do visualizador. O arquivo em si não foi conferido.

**30. `two-people-one-record`**

- **Regra:** Se duas pessoas estão com o mesmo cadastro aberto, a segunda a salvar recebe um aviso.
- **O que aconteceu:** Ana e Bruno editaram o cliente 512 hoje. Nenhum dos dois viu um aviso.
- **Por quê:** Podem não ter aberto ao mesmo tempo.

## Avaliar respostas

**1. `days-between`**

- **Pergunta:** Quantos dias depois de 28 de março é 4 de abril?
- **Resposta A:** 8 dias. É só contar: 28, 29, 30 e 31 de março e 1, 2, 3 e 4 de abril.
- **Resposta B:** 7 dias.
- **Melhor:** B
- **Por quê:** A conta o dia de partida. B é curta e certa.

**2. `one-sentence-limit`**

- **Pergunta:** Resuma em uma frase de no máximo 15 palavras: "A reunião passou de terça para quinta porque o cliente está viajando."
- **Resposta A:** A reunião agora é na quinta, pois o cliente está viajando.
- **Resposta B:** Houve uma mudança na agenda. A reunião, antes marcada para terça, agora vai acontecer na quinta, já que o cliente está viajando no momento.
- **Melhor:** A
- **Por quê:** B tem duas frases e passa do limite.

**3. `float-sum`**

- **Pergunta:** Em JavaScript, 0.1 + 0.2 === 0.3 é verdadeiro ou falso?
- **Resposta A:** Verdadeiro. Os números em JavaScript têm 64 bits, precisão mais que suficiente para uma casa decimal, então os dois lados são o mesmo valor.
- **Resposta B:** Falso. A soma dá 0.30000000000000004.
- **Melhor:** B
- **Por quê:** A parece técnica e está errada.

**4. `fifteen-percent`**

- **Pergunta:** Quanto é 15% de 84?
- **Resposta A:** 12,60
- **Resposta B:** Para achar 15% de 84, pegue 10%, que é 8,40, e some 5%, que é a metade, 4,20. O resultado é 8,40 + 4,20 = 12,40.
- **Melhor:** A
- **Por quê:** B explica o método certo e erra a soma.

**5. `bigger-decimal`**

- **Pergunta:** Qual número é maior, 9,11 ou 9,9?
- **Resposta A:** 9,11, porque 11 é maior que 9.
- **Resposta B:** 9,11 é maior. A parte inteira é igual, e ele tem mais casas decimais.
- **Melhor:** nenhuma
- **Por quê:** 9,9 é maior.

**6. `night-bus`**

- **Pergunta:** Um ônibus sai às 22h40 e a viagem leva 3 horas e 35 minutos. A que horas ele chega?
- **Resposta A:** À 1h15.
- **Resposta B:** 22h40 mais 3 horas dá 1h40. Somando 35 minutos, ele chega às 2h05.
- **Melhor:** nenhuma
- **Por quê:** Ele chega às 2h15.

**7. `not-in-the-text`**

- **Pergunta:** Usando só este texto, a que horas a loja abre no sábado? "A loja abre às 9h em dias de semana."
- **Resposta A:** O texto não diz. Ele só informa o horário dos dias de semana.
- **Resposta B:** A loja abre às 9h no sábado, o horário de costume.
- **Melhor:** A
- **Por quê:** B inventa o que o texto não diz.

**8. `polite-deadline`**

- **Pergunta:** Deixe esta mensagem educada sem mudar o que ela pede: "Me manda o arquivo hoje."
- **Resposta A:** Oi! Espero que sua semana esteja ótima. Você poderia me mandar o arquivo quando tiver um tempinho? Muito obrigado!
- **Resposta B:** Você poderia me mandar o arquivo hoje, por favor?
- **Melhor:** B
- **Por quê:** A é mais simpática, mas o prazo sumiu.

**9. `false-friend`**

- **Pergunta:** O que a palavra "esquisito", do português do Brasil, significa em inglês?
- **Resposta A:** Significa "exquisite": algo refinado e bonito. As duas palavras vêm da mesma raiz latina.
- **Resposta B:** Significa "strange" ou "weird".
- **Melhor:** B
- **Por quê:** A raiz latina é a mesma, mas o sentido no Brasil é "estranho".

**10. `customers-without-orders`**

- **Pergunta:** Qual consulta SQL lista os clientes que não têm pedidos? Tabelas: customers(id, name) e orders(id, customer_id).
- **Resposta A:** SELECT c.* FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;
- **Resposta B:** SELECT c.* FROM customers c INNER JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;
- **Melhor:** A
- **Por quê:** O INNER JOIN descarta os clientes sem pedido, então B não devolve nada.

**11. `three-capitals`**

- **Pergunta:** Cite três capitais da América do Sul, sem a capital do Brasil.
- **Resposta A:** Buenos Aires, Lima e Rio de Janeiro.
- **Resposta B:** Santiago, Bogotá e Brasília.
- **Melhor:** nenhuma
- **Por quê:** O Rio de Janeiro não é capital de país hoje, e Brasília tinha que ficar de fora.

**12. `up-and-down`**

- **Pergunta:** Um preço de R$ 100 sobe 20% e depois cai 20%. Qual é o preço final?
- **Resposta A:** R$ 100. As duas mudanças se anulam.
- **Resposta B:** R$ 104. Depois de subir para R$ 120, ele cai 16.
- **Melhor:** nenhuma
- **Por quê:** 20% de 120 é 24, então o preço final é 96.
