# football-tournament-bracket

Seeded single-elimination bracket generator for football tournaments — zero dependencies, ES modules, Node 18+ and browsers.

Gerador de chaveamento mata-mata para torneios de futebol, com cabeças de chave — zero dependências, módulos ES, Node 18+ e navegadores.

## Features / Recursos

- Standard seeding (1 vs last, favourites split across halves) / Cabeças de chave no padrão clássico
- Automatic byes for top seeds when the team count is not a power of two / Folgas automáticas para os melhores quando o número de times não é potência de 2
- Optional shuffle with injectable random source / Sorteio opcional com fonte aleatória injetável
- Record results and advance winners round by round / Registre resultados e avance os vencedores
- Input validation with clear errors / Validação de entrada com erros claros

## Usage / Uso

```js
import { createBracket, recordResult, readyMatches } from "football-tournament-bracket";

const bracket = createBracket([
  "Flamengo", "Palmeiras", "Corinthians", "São Paulo",
  "Grêmio", "Internacional", "Atlético-MG", "Botafogo",
]);

console.log(readyMatches(bracket));
// R1M1 Flamengo x Botafogo, R1M2 São Paulo x Grêmio, ...

recordResult(bracket, "R1M1", "Flamengo");
console.log(bracket.champion); // null until the final is decided
```

Shuffle instead of seeding / Sortear em vez de usar cabeças de chave:

```js
const bracket = createBracket(teams, { shuffle: true });
```

## API

| Function | Description |
| --- | --- |
| `createBracket(teams, options?)` | Build a bracket. `teams`: names (seed order) or `{name}` objects. Options: `shuffle`, `random`. |
| `recordResult(bracket, matchId, winner)` | Set a match winner and advance them. |
| `readyMatches(bracket)` | Matches with both teams known and no winner yet. |
| `seedOrder(size)` | Standard seeding order for a bracket of `size` slots. |

Each match is `{ id, round, home, away, winner }` with ids like `R1M1` (round 1, match 1). `bracket.champion` is set when the final is decided.

## Tests / Testes

```bash
npm test
```

## License / Licença

MIT — see [LICENSE](LICENSE).
