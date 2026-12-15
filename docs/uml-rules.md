# Regras de UML implementadas

O sistema oferece dois tipos de diagrama: **casos de uso** e **classes**. As regras de cada um estão abaixo.

# Diagrama de Caso de Uso

Referência rápida das regras de UML implementadas pelo `RelationshipRuleEngine` (`api/src/domain/relationship/relationship-rule-engine.ts`). Toda tentativa de criar um relacionamento que viole uma destas regras é rejeitada pela API com **HTTP 422** e um código de erro.

## Quem pode se relacionar com quem

| Relacionamento | Entre Ator e Caso de Uso | Entre dois Atores | Entre dois Casos de Uso |
|---|:---:|:---:|:---:|
| **Associação** | ✅ único caso permitido | ❌ | ❌ |
| **Generalização** | ❌ | ✅ | ✅ |
| **Inclusão** (`<<include>>`) | ❌ | ❌ | ✅ |
| **Extensão** (`<<extend>>`) | ❌ | ❌ | ✅ |

## Associação

- Único relacionamento possível entre um Ator e um Caso de Uso; sempre binário.
- Pode ter uma direção (`direction`), representando a navegabilidade:
  - `TO_USE_CASE`: o ator fornece dados ao caso de uso.
  - `TO_ACTOR`: o caso de uso retorna informações ao ator.
  - `UNDIRECTED` (padrão): sem direção definida.

## Generalização

- Entre dois Atores **ou** entre dois Casos de Uso — nunca misturando os dois tipos.
- Convenção adotada: o elemento de **origem** (`sourceId`) é o mais específico; o elemento de **destino** (`targetId`) é o mais geral.

## Inclusão (`<<include>>`)

- Somente entre Casos de Uso.
- Convenção: a **origem** é o caso de uso *base*; o **destino** é o caso de uso *incluído*.
- É uma obrigatoriedade: executar o caso de uso base implica executar o incluído (equivalente a uma chamada de sub-rotina).

## Extensão (`<<extend>>`)

- Somente entre Casos de Uso.
- Convenção: a **origem** é o caso de uso de *extensão* (opcional); o **destino** é o caso de uso *base*.
- Modela comportamento **opcional**, que só ocorre se uma condição for satisfeita. A condição pode ser descrita em texto livre no campo `condition`.

## Outras regras estruturais (válidas para todos os tipos)

| Código de erro | Quando ocorre |
|---|---|
| `SELF_RELATIONSHIP` | Um elemento foi relacionado consigo mesmo. |
| `CROSS_DIAGRAM` | Origem e destino pertencem a diagramas diferentes. |
| `ELEMENT_NOT_FOUND` | `sourceId`/`targetId` não corresponde a um ator/caso de uso existente no diagrama. |
| `INVALID_PAIR_FOR_ASSOCIATION` | Associação fora do par Ator↔Caso de Uso. |
| `INVALID_PAIR_FOR_GENERALIZATION` | Generalização misturando Ator com Caso de Uso. |
| `INVALID_PAIR_FOR_INCLUDE` | Inclusão fora do par Caso de Uso↔Caso de Uso. |
| `INVALID_PAIR_FOR_EXTEND` | Extensão fora do par Caso de Uso↔Caso de Uso. |
| `DUPLICATE_RELATIONSHIP` | Já existe um relacionamento do mesmo tipo entre exatamente o mesmo par de elementos. |

# Diagrama de Classes

Regras implementadas pelo `ClassRelationshipRuleEngine` (`api/src/domain/classdiagram/relationship/class-relationship-rule-engine.ts`) e pelas classes de domínio em `api/src/domain/classdiagram/`. Violações retornam **HTTP 422** com um código de erro.

## Classes, atributos e métodos

- Classe: nome, e opcionalmente **abstrata** (desenhada com nome em itálico e `{abstract}`).
- Atributo: `visibilidade nome : Tipo` — ex.: `- placa : String`. Visibilidade padrão: **privada**.
- Método: `visibilidade nome(parâmetros) : TipoRetorno` — ex.: `+ acelerar(km: int) : void`. Visibilidade padrão: **pública**. Sem tipo de retorno (construtores), a notação omite o `: Tipo`.
- Visibilidades: `+` pública, `-` privada, `#` protegida, `~` pacote.
- Nomes de classe, atributo e método são identificadores: letras (acentuadas inclusive), números, `_` e `$`, sem espaços e sem começar com número.
- Não pode haver duas classes com o mesmo nome no diagrama (sem diferenciar maiúsculas), nem dois atributos com o mesmo nome na mesma classe. Métodos com o mesmo nome são permitidos (sobrecarga).

## Relacionamentos

| Relacionamento | Origem (`sourceId`) | Destino (`targetId`) | Nome / multiplicidade | Pode ligar a classe a ela mesma? |
|---|---|---|:---:|:---:|
| **Associação** | primeira classe | segunda classe | ✅ | ✅ (reflexiva) |
| **Agregação** (◇) | todo | parte | ✅ | ❌ |
| **Composição** (◆) | todo | parte | ✅ | ❌ |
| **Generalização** (▷) | subclasse | superclasse | ❌ | ❌ |

- `sourceMultiplicity` fica junto à classe de origem; `targetMultiplicity`, junto à de destino. Lê-se do lado oposto: em *Estante 1 — \* Livro*, "uma Estante guarda muitos Livros".
- Multiplicidades aceitas: `1`, `0..1`, `*`, `0..*`, `1..*`, faixas como `2..7`, valores como `3` e listas como `2, 4`.
- **Navegabilidade** (só associação): `NONE` (sem seta), `SOURCE_TO_TARGET`, `TARGET_TO_SOURCE` ou `BIDIRECTIONAL`.
- Duas associações entre as mesmas classes são válidas se tiverem nomes diferentes (ex.: Pessoa *mora em* Cidade e Pessoa *nasceu em* Cidade).

## Códigos de erro

| Código de erro | Quando ocorre |
|---|---|
| `INVALID_IDENTIFIER` | Nome de classe, atributo ou método com espaço ou começando com número. |
| `DUPLICATE_CLASS_NAME` | Já existe uma classe com esse nome no diagrama. |
| `DUPLICATE_ATTRIBUTE` | A classe já tem um atributo com esse nome. |
| `SELF_RELATIONSHIP` | Agregação, composição ou generalização de uma classe com ela mesma. |
| `INVALID_MULTIPLICITY` | Multiplicidade fora do formato (ex.: `muitos`, `7..2`, `0`). |
| `COMPOSITE_MULTIPLICITY` | Composição com multiplicidade maior que 1 no lado do todo — a parte pertence a um único todo por vez. |
| `GENERALIZATION_CYCLE` | A herança criaria um ciclo (ex.: A herda de B e B herdaria de A, direta ou indiretamente). |
| `DUPLICATE_RELATIONSHIP` | Já existe um relacionamento do mesmo tipo, entre as mesmas classes e com o mesmo nome. |
| `ELEMENT_NOT_FOUND` / `CROSS_DIAGRAM` | Classe inexistente ou de outro diagrama. |
| `WRONG_DIAGRAM_TYPE` (400) | Operação de um tipo de diagrama usada em outro (ex.: adicionar ator a um diagrama de classes). |
