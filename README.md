# 📦 Tesouraria UFADS — Shekinah IAD

Sistema web de controle financeiro para o Departamento de Mulheres da UFADS.

---

## 🚀 Como usar

1. Abra o arquivo `index.html` no navegador (Chrome, Edge ou Firefox recomendados)
2. Faça login com as credenciais abaixo:

```
Usuário: rayssa
Senha:   123456
```

> **Dica para VS Code:** Instale a extensão **Live Server** (Ritwick Dey),  
> clique com o botão direito em `index.html` → *Open with Live Server*

---

## 📁 Estrutura do Projeto

```
ufads-tesouraria/
│
├── index.html                  ← Ponto de entrada do sistema
│
├── css/
│   ├── style.css               ← Estilos globais
│   └── login.css               ← Estilos da tela de login
│
├── js/
│   ├── utils.js                ← DB (localStorage), helpers, formatadores
│   ├── login.js                ← Autenticação
│   ├── dashboard.js            ← Dashboard e gráficos
│   ├── congregacoes.js         ← Módulo de congregações
│   ├── mulheres.js             ← Módulo de mulheres
│   ├── caixa.js                ← Controle de caixa (entradas/saídas)
│   ├── uniforme-festividade.js ← Uniformes da festividade
│   ├── uniforme-pandeiro.js    ← Uniformes do pandeiro
│   ├── vendas.js               ← Vendas e arrecadações
│   └── relatorios.js           ← Geração de relatórios
│
└── img/
    └── logo-ufads.png          ← Logo Shekinah IAD
```

---

## 🗂️ Módulos do Sistema

| Módulo               | Descrição                                         |
|----------------------|---------------------------------------------------|
| **Dashboard**        | Resumo financeiro com gráficos                    |
| **Congregações**     | Cadastro e gestão das congregações                |
| **Mulheres**         | Cadastro de membros por congregação               |
| **Controle de Caixa**| Lançamento de entradas e saídas                   |
| **Uniforme Festividade** | Controle de pagamentos por irmã              |
| **Uniforme Pandeiro** | Controle de pagamentos (módulo independente)     |
| **Vendas**           | Registro de pamonha, pão, bolo, etc.              |
| **Relatórios**       | Relatórios financeiros filtráveis e imprimíveis   |

---

## ⚙️ Regras de Negócio

- **Saídas** exigem justificativa obrigatória
- **Pagamento misto** aceita parte em PIX e parte em dinheiro
- **Total pago** = valor PIX + valor dinheiro (calculado automaticamente)
- **Saldo pendente** = valor total − total pago
- **Status automático:**
  - `Pendente` → nada pago
  - `Parcial` → pago parcialmente
  - `Pago` → quitado integralmente
- Pagamento maior que o total **não é permitido**
- Lançamentos de uniformes e vendas **impactam o caixa geral**

---

## 💾 Armazenamento

Todos os dados são persistidos em **`localStorage`** do navegador sob a chave `ufads_db`.  
Não requer servidor, banco de dados ou internet.

---

## 🛠️ Tecnologias

- HTML5 + CSS3 (variáveis CSS, Grid, Flexbox)
- JavaScript ES6+ (DOM, eventos, arrays, objetos)
- [Chart.js 4.4](https://www.chartjs.org/) — gráficos
- [Font Awesome 6.5](https://fontawesome.com/) — ícones
- [Google Fonts](https://fonts.google.com/) — Cinzel + Nunito

---

## 📝 Créditos

Desenvolvido para o Departamento de Mulheres da **UFADS — Shekinah IAD**.
