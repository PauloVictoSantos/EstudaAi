---
id: prog-3-03-02
titulo: "SQL: transações"
objetivos:
  - Agrupar operações numa transação com BEGIN, COMMIT e ROLLBACK, explicar
    atomicidade e as propriedades ACID em linguagem simples, e usar commit e
    rollback no sqlite3 do Python, inclusive com with conn.
habilidades:
  - prog.sql.modelagem
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_065 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Agrupar operações numa transação com BEGIN, COMMIT e ROLLBACK, explicar atomicidade e as propriedades ACID em linguagem simples, e usar commit e rollback no sqlite3 do Python, inclusive com with conn.

## Por que isso importa

Numa transferência de R\$ 100 de Ana para Bia, o banco tira 100 da conta de Ana e põe 100 na de Bia. Se o sistema cair entre os dois passos, o dinheiro some. Transações garantem que os dois passos acontecem juntos ou nenhum acontece.

## Conhecimentos prévios

- INSERT, UPDATE e DELETE
- Exceções em Python (les_prog_045)
- Tabelas e chaves (les_prog_060 a 062)

## Explicação

Uma transação é um grupo de comandos tratados como uma unidade. Começa com BEGIN, e termina com COMMIT (grava tudo de forma definitiva) ou ROLLBACK (desfaz tudo o que foi feito desde o BEGIN).

Atomicidade: a transação é tudo ou nada. Se um dos UPDATEs falhar, o ROLLBACK devolve o banco ao estado anterior, sem metade de transferência.

ACID resume as garantias: Atomicidade (tudo ou nada); Consistência (as regras, como chaves e NOT NULL, continuam valendo no fim); Isolamento (transações simultâneas não veem o trabalho incompleto umas das outras); Durabilidade (depois do COMMIT, os dados sobrevivem a uma queda de energia).

No módulo sqlite3 do Python, comandos que alteram dados abrem uma transação automaticamente. Eles só ficam gravados depois de conn.commit(); conn.rollback() desfaz. Fechar a conexão sem commit perde as alterações.

with conn: é um atalho: ao sair do bloco sem erro, faz commit; se ocorrer uma exceção, faz rollback. Observação: o with não fecha a conexão, só cuida da transação.

Transações curtas são melhores: enquanto uma transação de escrita está aberta, outras escritas podem ter de esperar. Nunca deixe uma transação aberta aguardando o usuário digitar algo.

## Na prática

- BEGIN; UPDATE contas SET saldo = saldo - 100 WHERE id = 1; UPDATE contas SET saldo = saldo + 100 WHERE id = 2; COMMIT;
- with conn: conn.execute('INSERT ...')

## Comparações

- COMMIT × ROLLBACK: grava × desfaz.
- Com transação × sem: tudo ou nada × risco de estado pela metade.
- with conn × conn.close(): o primeiro cuida do commit/rollback; o segundo fecha a conexão.

## Exemplos resolvidos

### Implemente a transferência de 100 da conta 1 para a 2 em Python, desfazendo tudo em caso de erro.

1. Abra o bloco with conn: para controlar a transação.
2. Dentro dele, debite: conn.execute('UPDATE contas SET saldo = saldo - ? WHERE id = ?', (100, 1)).
3. Credite: conn.execute('UPDATE contas SET saldo = saldo + ? WHERE id = ?', (100, 2)).
4. Se algo levantar exceção, o with faz rollback e nenhuma conta muda.
5. Sem erro, o with faz commit e as duas mudanças ficam gravadas juntas.

## Prática guiada

Depois de três INSERTs no Python, o que é preciso para que fiquem gravados?

- Pista 1: o sqlite3 abriu uma transação sozinho.
- Pista 2: ela precisa ser confirmada.
- Pista 3: qual método do objeto de conexão faz isso?

**Resposta:** conn.commit()

## Onde se usa

- Transferências e pagamentos
- Criar pedido e baixar estoque juntos
- Importar um arquivo inteiro ou nada

## Erros comuns

- Esquecer conn.commit() e perder os dados.
- Fazer os dois UPDATEs de uma transferência sem transação.
- Achar que with conn fecha a conexão.
- Deixar transações abertas por muito tempo.

## Resumo

- BEGIN … COMMIT ou ROLLBACK.
- Atomicidade: tudo ou nada.
- ACID: atomicidade, consistência, isolamento, durabilidade.
- Python: conn.commit(), conn.rollback(), with conn.

## Referências

- sqlite.org: Transaction
- docs.python.org: sqlite3 — transaction control
