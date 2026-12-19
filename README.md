# Caio Mecânica Rápida · 1.0

O ZIP inclui o código-fonte na raiz e uma compilação sem banco em `dist`. A página inicial usa o Gol grafite provisório da arte aprovada. A foto real do Caio está na seção Atendimento. Os contatos e o CNPJ ficam em main.tsx.

## Ver a demonstração sem instalar programas

1. Descompacte o arquivo. No Netlify Drop, envie apenas a pasta `dist` para um site de teste. Isso publica uma prévia. Se preferir evitar um deploy extra, siga direto para a configuração abaixo.
2. Abra o endereço publicado e acrescente `/?demo=1#cliente` ao domínio. Clique em Nova solicitação e use dados fictícios. Na faixa amarela, alterne para o painel do Caio e crie uma ordem a partir do pedido.
3. A demonstração guarda registros apenas no navegador atual e não exige senha. Limpe os dados do site para apagar o teste. A página pública sem banco envia pedidos só pelo WhatsApp. Em produção, com as duas variáveis configuradas, a demonstração é desativada.

## Ativar as contas e publicar pelo GitHub

1. Crie um projeto Supabase dedicado à oficina. No SQL Editor execute todo o arquivo banco.sql uma única vez. Ele cria duas tabelas e suas políticas de acesso.
2. Em Authentication, crie a conta do Caio com e-mail dele e confirmação. Copie o **User UID** da conta. Em uma nova consulta, substitua o texto entre aspas pelo UID e execute:

```sql
insert into public.caio_admin(uid) values ('COLE-O-UID-AQUI');
```

3. No repositório privado caio-mecanica-rapida, envie os arquivos da raiz, inclusive public, package.json, package-lock.json e netlify.toml. Deixe dist e node_modules de fora. Mantenha o .gitignore. Se o repositório já tiver README, preserve o conteúdo que desejar antes de substituir.
4. No Netlify, importe o repositório do GitHub. Diretório base na raiz, comando `npm run build`, publicação em `dist`. Antes do deploy, cadastre as duas variáveis de ambiente abaixo usando o painel Connect do projeto Supabase.
   - VITE_SUPABASE_URL recebe a URL do projeto.
   - VITE_SUPABASE_ANON_KEY recebe a chave pública publishable ou anon. Nunca use chave secreta, service_role ou senha do banco no site.
5. Publique. No Supabase, em Authentication e URL Configuration, defina Site URL e autorize o endereço HTTPS exato do site, incluindo a barra final, nas URLs de redirecionamento. Ative cadastro por e-mail e confirmação. Teste o recebimento de mensagens de confirmação e recuperação. Após alterar variáveis, gere um novo deploy.
6. Abra `/#admin` com a conta autorizada e `/#cliente` em uma janela privada com outra conta. Verifique se a conta comum não entra no painel. A recuperação permite definir nova senha pelo link enviado ao e-mail.

## Fluxo diário

- Visitantes enviam a mensagem diretamente pelo WhatsApp. Para acompanhar pelo site, o cliente entra primeiro e usa Nova solicitação. O pedido fica salvo mesmo que não envie a mensagem.
- O painel abre em Solicitações. Atualiza a cada 20 segundos com a aba visível. Edite a situação e use os botões do pedido para cadastrar cliente, veículo, agenda ou ordem. Confira os dados antes de salvar. O vínculo com a conta vem do pedido original. Registros criados diretamente no painel ficam internos. Excluir o pedido não exclui os registros derivados.
- O cliente vê seus veículos, horários, pedidos e ordens vinculados, incluindo observações. Não escreva anotações internas nesses campos. Use Imprimir / PDF na ordem e selecione Salvar como PDF.
- Agenda usa hora local da oficina. Bloqueia dois inícios iguais, exceto cancelamentos. Não calcula sobreposição de durações.
- Financeiro soma entradas e saídas da lista filtrada. Estoque indica itens no mínimo ou abaixo. Lance recebimentos e baixas manualmente após concluir a ordem.
- No celular, abra o site em HTTPS e use Instalar ou Adicionar à tela inicial. A página pública usa cache. Login, sincronização e WhatsApp requerem internet.

## Desenvolvimento

Use Node 22 atualizado e execute `npm ci`, depois `npm run dev`. Sem variáveis, localhost permite testar a demonstração diretamente. Para usar o banco, copie .env.example para .env.local e preencha as variáveis. Para compilar e conferir, use `npm run build` e `npm run preview`. Não abra index.html com duplo clique.
