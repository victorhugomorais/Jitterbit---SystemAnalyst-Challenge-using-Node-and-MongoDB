# Orders API

Projeto de exemplo para gerenciar pedidos (CRUD) em Node.js + Express e MongoDB.

Run (development)

1. Start MongoDB (Docker):

```powershell
docker run --name mongo-dev -p 27017:27017 -d mongo:6.0
```

2. Create `.env` (if not present):

```powershell
Copy-Item .env.example .env
notepad .env
```

3. Start server:

```powershell
node server.js
# or run in background
Start-Process -FilePath node -ArgumentList 'server.js' -WorkingDirectory (Resolve-Path .) -RedirectStandardOutput .\server.log -RedirectStandardError .\server.err -NoNewWindow
```

Endpoints

- `POST /order` — criar pedido (body JSON conforme enunciado)
- `GET /order/:orderId` — obter pedido por id
- `GET /order/list` — listar pedidos (opcional; suporta `?limit=&skip=`)
- `PUT /order/:orderId` — atualizar pedido
- `DELETE /order/:orderId` — deletar pedido

Exemplo curl POST:

```bash
curl -X POST http://localhost:3000/order \
  -H "Content-Type: application/json" \
  -d '{"numeroPedido":"v10089015vdb-01","valorTotal":10000,"dataCriacao":"2023-07-19T12:24:11.5299601+00:00","items":[{"idItem":"2434","quantidadeItem":1,"valorItem":1000}]}'
```

Observações

- Os mapeamentos (mapping) do payload para o formato salvo estão em `src/utils/mapper.js`.
- Variáveis sensíveis não devem ser commitadas; `.env` está no `.gitignore`.
