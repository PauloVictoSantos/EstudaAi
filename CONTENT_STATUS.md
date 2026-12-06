# Status do conteúdo

Andamento da Fase 3 (5 módulos completos por trilha). Atualizado ao fim de cada módulo com
`npm run validate-content -- --status`, para o trabalho poder ser retomado de onde parou.

Critério de **completo** (o mesmo do validador): ≥ 19 lições no módulo (+ o chefão); cada lição com exatamente 3 etapas e
≥ 6 questões por etapa (fácil → médio → difícil), todas com resposta certa, explicação e dica; mídia existente,
com texto alternativo e listada no `CREDITS.md`; contas de Mat/Fís/Quím conferidas por script (`verificacao_python`).

Ordem de produção: Linguagens (Inglês → Espanhol → Francês), Matemática, Português, Programação, Biologia, Física, Química.

<!-- tabela:inicio -->
| Trilha | Módulo | Título | Lições | Questões | Status |
| --- | --- | --- | ---: | ---: | --- |
| Matemática | mat-1-01 | Números naturais e operações | 19 | 342 | ✅ completo |
| Matemática | mat-1-02 | Múltiplos e divisores | 8 | 144 | 🟡 incompleto |
| Matemática | mat-1-03 | Frações I | 8 | 144 | 🟡 incompleto |
| Matemática | mat-1-04 | Frações II | 8 | 144 | 🟡 incompleto |
| Matemática | mat-1-05 | Decimais | 8 | 144 | 🟡 incompleto |
| Português | por-1-01 | Ortografia | 8 | 144 | 🟡 incompleto |
| Português | por-1-02 | Sílaba e tonicidade | 8 | 144 | 🟡 incompleto |
| Português | por-1-03 | Acentuação gráfica | 8 | 144 | 🟡 incompleto |
| Português | por-1-04 | Classes de palavras I | 8 | 144 | 🟡 incompleto |
| Português | por-1-05 | Classes de palavras II | 8 | 144 | 🟡 incompleto |
| Programação | prog-1-01 | Lógica e algoritmos | 5 | 35 | 🟡 incompleto |
| Programação | prog-1-02 | Variáveis, tipos e input | 0 | 0 | ⬜ vazio |
| Programação | prog-1-03 | Operadores, expressões e strings | 0 | 0 | ⬜ vazio |
| Programação | prog-1-04 | Condições | 0 | 0 | ⬜ vazio |
| Programação | prog-1-05 | Laços | 0 | 0 | ⬜ vazio |
| Inglês | ing-1-01 | Greetings and to be | 8 | 144 | 🟡 incompleto |
| Inglês | ing-1-02 | To be (negative and questions) | 8 | 144 | 🟡 incompleto |
| Inglês | ing-1-03 | Numbers, time and there is/are | 8 | 144 | 🟡 incompleto |
| Inglês | ing-1-04 | Present simple (affirmative) | 8 | 144 | 🟡 incompleto |
| Inglês | ing-1-05 | Present simple (negative and questions) | 8 | 144 | 🟡 incompleto |
| Espanhol | esp-1-01 | Saludos y presentaciones | 8 | 144 | 🟡 incompleto |
| Espanhol | esp-1-02 | La familia y la descripción | 8 | 144 | 🟡 incompleto |
| Espanhol | esp-1-03 | La rutina y el tiempo | 8 | 144 | 🟡 incompleto |
| Espanhol | esp-1-04 | Comida y compras | 8 | 144 | 🟡 incompleto |
| Espanhol | esp-1-05 | La ciudad y los viajes | 8 | 144 | 🟡 incompleto |
| Francês | fra-1-01 | Salutations et présentations | 8 | 144 | 🟡 incompleto |
| Francês | fra-1-02 | La famille et la description | 8 | 144 | 🟡 incompleto |
| Francês | fra-1-03 | Le quotidien | 8 | 144 | 🟡 incompleto |
| Francês | fra-1-04 | Manger et acheter | 8 | 144 | 🟡 incompleto |
| Francês | fra-1-05 | En ville et en voyage | 8 | 144 | 🟡 incompleto |
| Biologia | bio-1-01 | A célula | 0 | 0 | ⬜ vazio |
| Biologia | bio-1-02 | Classificação dos seres vivos | 0 | 0 | ⬜ vazio |
| Biologia | bio-1-03 | O corpo humano | 0 | 0 | ⬜ vazio |
| Biologia | bio-1-04 | Ecologia | 0 | 0 | ⬜ vazio |
| Biologia | bio-1-05 | Genética e evolução | 0 | 0 | ⬜ vazio |
| Física | fis-1-01 | Grandezas e medidas | 0 | 0 | ⬜ vazio |
| Física | fis-1-02 | Movimento | 0 | 0 | ⬜ vazio |
| Física | fis-1-03 | Forças e leis de Newton | 0 | 0 | ⬜ vazio |
| Física | fis-1-04 | Energia | 0 | 0 | ⬜ vazio |
| Física | fis-1-05 | Ondas, luz e eletricidade | 0 | 0 | ⬜ vazio |
| Química | qui-1-01 | Matéria e suas propriedades | 0 | 0 | ⬜ vazio |
| Química | qui-1-02 | O átomo | 0 | 0 | ⬜ vazio |
| Química | qui-1-03 | A tabela periódica | 0 | 0 | ⬜ vazio |
| Química | qui-1-04 | Ligações químicas | 0 | 0 | ⬜ vazio |
| Química | qui-1-05 | Reações e funções inorgânicas | 0 | 0 | ⬜ vazio |
<!-- tabela:fim -->

## Notas para retomar

- A lista `licoes` de cada módulo no `curriculo.yaml` precisa ter exatamente as lições escritas: o chefão só libera
  com todas as lições do módulo concluídas, e o módulo seguinte só abre depois do chefão. Ao escrever uma lição nova,
  acrescente o título na lista.
- **ing-1-01**: 8 lições (meta: 12). Títulos planejados que saíram da lista até serem escritos: Numbers 1 to 20,
  Personal pronouns, Adjectives with to be, Classroom English, Polite expressions, Listening - meeting people,
  Writing - a short introduction, Revisão do módulo.
- Lições antigas de Matemática, Português e Programação têm 7 questões sem `etapa`: aparecem como incompletas até
  ganharem 3 etapas × 6 questões.
