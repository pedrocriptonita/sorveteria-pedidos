# 🍦 Sistema de Pedidos — Configuração do Pagamento PIX

> **Para quem é esse guia?**
> Para o dono da sorveteria. Não é preciso saber nada de tecnologia — só seguir os passos abaixo.

---

## Por que você precisa fazer isso?

O seu sistema aceita pagamento via **PIX**. Para que o dinheiro dos clientes caia **direto na sua conta do Mercado Pago**, o sistema precisa de uma "chave de autorização" gerada pelo próprio Mercado Pago.

**Essa chave não é a sua senha.** Ela só permite que o sistema gere cobranças PIX em seu nome — nada mais.

---

## Passo a passo (leva cerca de 5 minutos)

### Passo 1 — Acesse o painel de desenvolvedores

1. Abra o link abaixo no seu celular ou computador:
   👉 **https://www.mercadopago.com.br/developers/panel/app**

2. Faça login com o **e-mail e senha normais** da sua conta do Mercado Pago.

---

### Passo 2 — Crie um aplicativo

> Se já aparecer um aplicativo criado na tela, **pule para o Passo 3**.

1. Clique em **"Criar aplicativo"**.
2. Em **Nome**, coloque qualquer nome (ex.: `Sorveteria - Sistema de Pedidos`).
3. Em **Finalidade**, escolha **"Pagamentos online"**.
4. Clique em **"Criar"**.

---

### Passo 3 — Copie a chave de acesso (Access Token)

1. Clique no aplicativo que você criou (ou no existente).
2. No menu do lado esquerdo, clique em **"Credenciais de produção"**.
3. Localize o campo chamado **Access Token** — é um código longo que começa com `APP_USR-...`
4. Clique em **copiar** (ícone de duas folhas ao lado do código).

✅ **Guarde esse código** — você vai precisar enviar para o desenvolvedor.

---

### Passo 4 — Copie a chave do Webhook

> O **Webhook** é o aviso automático que o Mercado Pago envia para o sistema quando um pagamento é confirmado. Sem ele, o sistema não sabe que o cliente pagou.

1. No mesmo menu do lado esquerdo, clique em **"Webhooks"** (ou "Notificações Webhooks").
2. Clique na aba **"Produção"**.
3. Ative as notificações de **"Pagamentos"** (ligue o botão se estiver desligado).
4. Localize o campo **"Chave secreta"** ou **"Secret Key"**.
5. Clique em **copiar**.

✅ **Guarde esse código também** — você vai precisar enviar para o desenvolvedor.

---

## O que fazer com os códigos?

Envie os dois códigos para o Pedro (desenvolvedor) pelo WhatsApp ou pelo meio de comunicação que vocês combinaram:

```
Access Token:   APP_USR-...
Chave Webhook:  (código gerado pelo Mercado Pago)
```

> **Esses códigos são confidenciais.** Não compartilhe com ninguém além do desenvolvedor responsável pelo seu sistema.

---

## Dúvidas frequentes

**❓ Isso dá acesso à minha conta?**
Não. Esses códigos só permitem *criar cobranças PIX*. Não é possível transferir, sacar ou ver o extrato completo com eles.

**❓ E se eu trocar a senha do Mercado Pago?**
Sem problema. Os códigos continuam funcionando normalmente.

**❓ E se eu quiser desativar o sistema no futuro?**
Basta entrar no painel de desenvolvedores e deletar o aplicativo. Os códigos param de funcionar imediatamente.

**❓ Isso tem algum custo?**
Não. Criar o aplicativo no Mercado Pago é gratuito. O Mercado Pago cobra apenas a taxa normal por transação PIX recebida (geralmente 0,99% por pagamento).

---

*Em caso de dúvidas, entre em contato com o desenvolvedor.*
