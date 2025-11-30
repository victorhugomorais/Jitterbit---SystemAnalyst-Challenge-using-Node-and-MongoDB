// mapInputToOrder(payload) -> converte o JSON recebido para o formato salvo no DB
function mapInputToOrder(payload) {
  if (!payload) return null;
  const { numeroPedido, valorTotal, dataCriacao, items } = payload;

  const creationDate = dataCriacao ? new Date(dataCriacao) : new Date();

  const mappedItems = Array.isArray(items)
    ? items.map((it) => {
        const productId = Number(it.idItem);
        return {
          productId: Number.isNaN(productId) ? it.idItem : productId,
          quantity: Number(it.quantidadeItem || 0),
          price: Number(it.valorItem || 0),
        };
      })
    : [];

  return {
    orderId: numeroPedido,
    value: Number(valorTotal || 0),
    creationDate,
    items: mappedItems,
  };
}

module.exports = { mapInputToOrder };
