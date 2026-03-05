const { translateByLanguage } = require('./localization');

function toFixedOrNull(value) {
  if (typeof value !== 'number') {
    return '';
  }
  return value.toFixed(2);
}

function formatReceipt(receiptJson, languageCode) {
  const headers = {
    category: translateByLanguage(languageCode, 'tableHeaderCategory'),
    item: translateByLanguage(languageCode, 'tableHeaderItem'),
    quantity: translateByLanguage(languageCode, 'tableHeaderQuantity'),
    price: translateByLanguage(languageCode, 'tableHeaderPrice'),
    total: translateByLanguage(languageCode, 'tableHeaderTotal'),
  };

  const itemsGrouped = Array.isArray(receiptJson.itemsGrouped)
    ? receiptJson.itemsGrouped
    : [];

  if (itemsGrouped.length === 0) {
    return translateByLanguage(languageCode, 'noItems');
  }

 
 const headerRow = `| ${headers.category} | ${headers.item} | ${headers.quantity} | ${headers.price} | ${headers.total} |`;
  const separatorRow = `|-${'-'.repeat(headers.category.length)}-|-${'-'.repeat(
    headers.item.length,
  )}-|-${'-'.repeat(headers.quantity.length)}-|-${'-'.repeat(
    headers.price.length,
  )}-|-${'-'.repeat(headers.total.length)}-|`;

  const rows = [];

  for (const group of itemsGrouped) {
    // Локализуем категорию
    const categoryKey = 'category' + (group.category || '');
    const localizedCategory = translateByLanguage(languageCode, categoryKey) || group.category || '';

    const items = Array.isArray(group.items) ? group.items : [];

    for (const item of items) {
      // Локализуем товар
      const itemKey = 'item' + (item.name || '');
      const localizedItem = translateByLanguage(languageCode, itemKey) || item.name || '';

      rows.push(
        `| ${localizedCategory} | ${localizedItem} | ${item.quantity ?? ''} | ${toFixedOrNull(
          item.price,
        )} | ${toFixedOrNull(item.total)} |`,
      );
    }
  }

  return [headerRow, separatorRow, ...rows].join('\n');
}

module.exports = {
  formatReceipt,
};