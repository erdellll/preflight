<div align="center">

# Preflight

**Encontre as falhas de segurança que vão junto com apps feitos às pressas, antes que seus usuários as encontrem.**

[![CI](https://github.com/erdellll/preflight/actions/workflows/ci.yml/badge.svg)](https://github.com/erdellll/preflight/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/vibe-preflight)](https://www.npmjs.com/package/vibe-preflight)
[![Node 20+](https://img.shields.io/badge/node-%E2%89%A520-blue.svg)](../package.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](../LICENSE)

[English](../README.md) · [Español](README.es.md) · **Português (BR)** · [Français](README.fr.md) · [Deutsch](README.de.md) · [Türkçe](README.tr.md) · [Bahasa Indonesia](README.id.md) · [हिन्दी](README.hi.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Русский](README.ru.md)

</div>

O Preflight é um scanner de linha de comando para apps web, gratuito e de código aberto. Ele procura chaves vazadas, bancos de dados abertos, pagamentos sem verificação e itens básicos de lançamento que ficaram faltando, e sugere uma correção para cada problema encontrado.

```bash
npx vibe-preflight
```

Precisa do Node.js 20 ou mais recente e não exige conta. A análise roda na sua máquina, e seu código nunca sai dela.

![Trecho da análise do app de demonstração: pontuação 0 de 100, nota F, com 6 problemas críticos, 4 avisos e 4 itens informativos em 23 verificações. Cada problema mostra um arquivo e uma correção.](assets/report-card.png)

<div align="center"><sub>Trecho da análise do app de demonstração incluído, que tem falhas de propósito. Rode você mesmo com <code>npx vibe-preflight --demo</code>.</sub></div>

## Por que ele existe

Com as ferramentas de IA, quem não tem experiência em segurança consegue criar e lançar um app em um fim de semana. Os erros que expõem os usuários são bem conhecidos e costumam ser rápidos de corrigir, mas ninguém avisa antes do lançamento.

- **Bancos de dados abertos.** Uma análise de março de 2025, com 1.645 projetos exibidos na vitrine do criador de apps Lovable, encontrou [170 com segurança em nível de linha inadequada no Supabase](https://mattpalmer.io/posts/2025/05/statement-on-CVE-2025-48757/). (A Lovable contesta o CVE resultante e diz que proteger os dados do app é responsabilidade de cada cliente.)
- **Regras abertas no Firebase.** Em 2024, pesquisadores estimaram que sites com o Firebase mal configurado haviam exposto [cerca de 125 milhões de registros de usuários](https://env.fail/posts/firewreck-1/).
- **Chaves vazadas.** A GitGuardian contou [28,65 milhões de novos segredos escritos direto no código](https://blog.gitguardian.com/the-state-of-secrets-sprawl-2026/) em commits públicos no GitHub em 2025.

Equipes profissionais têm revisões de segurança e scanners pagos. O Preflight é para todo o resto: um comando, explicações em inglês simples e custo zero.

## O que ele verifica

Hoje são 23 verificações, em três grupos. Veja [todas as verificações](rules.md).

| Grupo | Exemplos | O que pode dar errado |
|---|---|---|
| **Segurança** | Chaves secretas no código do cliente, tabelas do Supabase sem segurança em nível de linha, regras abertas no Firebase, webhooks do Stripe sem verificação de assinatura, SQL montado com dados da requisição | Estranhos leem ou alteram dados dos usuários, gastam seu dinheiro ou falsificam um pagamento |
| **Confiabilidade** | Rotas de login sem limite de tentativas, URLs `localhost` na configuração de produção, nenhum monitoramento de erros, nenhum lockfile | Senhas descobertas por tentativa e erro, versões quebradas, falhas de que ninguém fica sabendo |
| **Itens básicos de lançamento** | Sem política de privacidade ou termos, sem título de página e imagem de compartilhamento, sem página 404 | App reprovado na revisão, problemas legais, prévias de link quebradas |

## Por que confiar em um resultado

- **Toda verificação é testada dos dois lados.** Ela precisa apontar o problema em um projeto de exemplo com falha e ficar em silêncio em um projeto correto; senão, os testes falham.
- **Nada fica escondido.** Cada verificação é um arquivo curto e legível em [`src/rules`](../src/rules), sem dependências em tempo de execução.
- **Seus segredos continuam secretos.** Os relatórios dizem que tipo de chave foi encontrado e onde, nunca a chave em si.

[Como as verificações funcionam](how-checks-work.md) explica o método, os tipos de fraqueza CWE correspondentes e os limites conhecidos.

### O que ele não faz

O Preflight procura padrões nos arquivos do código-fonte. Ele não executa seu app nem olha seu banco de dados em produção, então vai deixar passar algumas coisas, e um relatório limpo não prova que um app é seguro. É um cinto de segurança, não uma auditoria de segurança.

## Como usar

```bash
npx vibe-preflight [path]              # analisa uma pasta (padrão: pasta atual)
npx vibe-preflight --html              # também gera um preflight-report.html para compartilhar
npx vibe-preflight --json              # saída legível por máquina (docs/json.md)
npx vibe-preflight --ignore a,b        # pula verificações pelo id
npx vibe-preflight --fail-on warning   # regra do código de saída: critical (padrão) | warning | never
```

Defina `NO_COLOR=1` para desativar as cores na saída.

**Para silenciar um resultado**, use `// preflight-ignore <check-id>` na linha apontada ou na linha acima. Se o resultado for sobre um arquivo inteiro, coloque o comentário nas cinco primeiras linhas do arquivo. Para pular uma verificação no projeto todo, use `--ignore <check-id>`.

### No CI

```yaml
- run: npx vibe-preflight --fail-on critical
```

O comando termina com o código 1 quando um resultado atinge o nível de `--fail-on`, então uma chave vazada bloqueia o merge. O [docs/ci.md](ci.md) tem exemplos completos para GitHub Actions, GitLab, CircleCI e Bitbucket.

### No Claude Code

O Preflight também é um plugin do Claude Code. O comando `/preflight` roda a análise, explica os resultados e se oferece para corrigir os problemas críticos um por um, pedindo sua permissão antes de cada mudança.

```text
/plugin marketplace add erdellll/preflight
/plugin install preflight@preflight
```

## Como contribuir

Uma nova verificação é um arquivo pequeno e duas pastas de exemplo, sem etapa de build e sem nada para instalar. O [CONTRIBUTING.md](../CONTRIBUTING.md) mostra o passo a passo, e as issues com o rótulo [`good first issue`](https://github.com/erdellll/preflight/issues?q=is%3Aopen+label%3A%22good+first+issue%22) foram escritas para quem está fazendo a primeira contribuição em código aberto.

O que mais ajuda é relatar um [falso positivo](https://github.com/erdellll/preflight/issues/new?template=false-positive.yml): código correto que o Preflight apontou como problema. Para relatar uma vulnerabilidade no próprio Preflight, veja o [SECURITY.md](../SECURITY.md).

A maioria das verificações e todas as traduções foram escritas por colaboradores. Obrigado.

<a href="https://github.com/erdellll/preflight/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=erdellll/preflight" alt="Colaboradores do Preflight" />
</a>

## Perguntas frequentes

**O Preflight envia meu código para algum lugar?**
Não. A análise não faz chamadas de rede nem coleta telemetria. O `npx` acessa o registro do npm uma vez, para baixar o Preflight.

**Tirar 100/100 significa que meu app é seguro?**
Não. Significa que nenhuma dessas verificações encontrou um problema. Veja [O que ele não faz](#o-que-ele-não-faz).

**Quais stacks ele entende?**
Ele consegue analisar qualquer projeto. As verificações conhecem melhor Next.js, Vite, Expo, Supabase, Firebase, Stripe, Express e HTML puro.

**Por que um arquivo com link simbólico não foi verificado?**
Links simbólicos são ignorados de propósito: segui-los pode gerar um loop infinito ou ler arquivos fora do seu projeto. Por isso, um `.env` que aponta para um arquivo em outro lugar não aparece no relatório.

## Licença

[MIT](../LICENSE). Livre para qualquer uso.
