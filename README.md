# Resenha Cars — Sistema de Locação de Veículos

**Aluno(a):** Gerson Abdu Miranda Seidi

Aplicação web para gerenciar uma locadora de veículos: cadastro da frota e dos clientes e todo o ciclo da locação, da retirada à devolução, com contrato, vistorias, pagamentos e nota fiscal.

Trabalho de laboratório feito com React, TypeScript, Bootstrap e JSON Server.

## Tecnologias

- React 19 com Vite (template `react-ts`)
- TypeScript (sem `any`)
- React Router
- Bootstrap 5
- Axios
- JSON Server (API REST simulada com o arquivo `db.json`)

## Funcionalidades

- **Cadastros:** marcas, categorias (com valor da diária), modelos, veículos (com foto), manutenções e clientes.
- **Locação:** registro com cliente, veículo disponível e datas, cálculo automático do valor previsto, contrato gerado automaticamente e vistoria de retirada.
- **Devolução:** vistoria de devolução, recálculo do valor total e atualização do km do veículo.
- **Pagamentos:** vários pagamentos por locação, com forma e status.
- **Nota fiscal:** emitida somente para locação finalizada, no máximo uma por locação.
- **Consultas:** locações filtradas por status e por cliente, detalhes completos da locação, status do veículo (disponível, locado ou em manutenção) e histórico de manutenções por veículo.

## Regras de negócio

- RN01: veículo com locação em aberto não pode ser locado novamente.
- RN02: a devolução prevista deve ser depois da retirada.
- RN03: cliente com CNH vencida não pode fazer locação.
- RN04: o km de devolução não pode ser menor que o de retirada.
- RN05: a nota fiscal só é emitida para locações finalizadas.
- RN06: registro com dependentes não pode ser excluído (exibe mensagem ao usuário).
- Placa e chassi de veículos, e CPF e CNH de clientes, não podem se repetir.

## Como executar

Pré-requisito: Node.js instalado.

```bash
npm install
npm run server
npm run dev
```

Use dois terminais: um para a API (`npm run server`, porta 3001) e outro para o site (`npm run dev`, porta 5173). Depois abra `http://localhost:5173`.

Também é possível subir os dois de uma vez com `npm start`.

## Estrutura do projeto

```
locadora-veiculos/
├── db.json
├── package.json
├── README.md
├── public/carros/        fotos dos veículos, organizadas por modelo
└── src/
    ├── components/       componentes reutilizáveis (Button, Input, Select, TextArea, Table, Modal, Alert, Navbar, Card, Checkbox)
    ├── models/           interfaces e funções auxiliares das entidades do MER
    ├── pages/            telas da aplicação, uma pasta por funcionalidade
    ├── service/          comunicação com a API (JSON Server)
    ├── App.tsx
    └── main.tsx
```

## Dados de exemplo

O `db.json` já vem com marcas, categorias, modelos, 12 veículos e 3 clientes. A cliente Marina Alves está com a CNH vencida de propósito, para testar a RN03.

## Prints das principais telas

### Home
![Home](prints/home.png)

### Veículos
![Veículos](prints/veiculos.png)

### Manutenções
![Manutenções](prints/manutencoes.png)

### Clientes
![Clientes](prints/clientes.png)

### Nova locação
![Nova locação](prints/nova-locacao.png)

### Detalhes da locação
![Detalhes da locação](prints/detalhes-locacao.png)