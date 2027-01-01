(function (root) {
  'use strict';
  const fees = [['packaging','包装费'],['freight','运输费'],['inspection','检验费'],
                ['agency','代理费'],['duty','关税'],['otherTax','其他税费'],['misc','其他成本']];
  function calculate(input) {
    const quantity = Number(input.quantity), material = Number(input.material);
    const loss = Number(input.loss), fx = Number(input.fx), price = Number(input.price);
    if (![quantity,material,loss,fx,price].every(Number.isFinite) || quantity <= 0 || material < 0 || loss < 0 || loss >= 100 || fx <= 0 || price < 0) {
      throw Error('请检查数量、损耗、汇率和售价。损耗须低于 100%，数量和汇率须大于零。');
    }
    let sellerCosts = material * quantity, buyerCosts = 0;
    const unpaid = [];
    for (const [key, label] of fees) {
      const values = input[key] || {};
      if ((values.amount === '' || values.amount == null) && values.unknown) unpaid.push(label);
      const amount = Number(values.amount || 0);
      if (!Number.isFinite(amount) || amount < 0) throw Error('费用须为有效的非负数。');
      if (values.payer === 'buyer') buyerCosts += amount;
      else sellerCosts += amount;
    }
    const saleable = quantity * (1 - loss / 100);
    const breakEven = sellerCosts / (saleable * fx);
    const quotes = Array.from(new Set([...(input.quotes || []), price])).sort((a,b) => a-b);
    if (quotes.length > 20 || quotes.some(x => !Number.isFinite(x) || x < 0)) throw Error('请输入最多 20 个非负报价。');
    const results = quotes.map(quote => {
      const revenue = quote * fx * saleable;
      if (!Number.isFinite(revenue)) throw Error('数值过大，请检查输入。');
      return {quote, revenue, profit: revenue - sellerCosts};
    });
    if (![saleable, breakEven, sellerCosts, buyerCosts].every(Number.isFinite)) throw Error('数值过大，请检查输入。');
    return {saleable, sellerCosts, buyerCosts, breakEven, results, unpaid,
            profit: results.find(row => row.quote === price).profit};
  }
  root.TradeCalculator = {fees, calculate};
  if (typeof module !== 'undefined') module.exports = root.TradeCalculator;
})(typeof window === 'undefined' ? globalThis : window);

