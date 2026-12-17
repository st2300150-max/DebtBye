/** Integer NTD settlement. Shares are costs; repayments transfer from debtor to creditor. */
export function calculateBalances(members, expenses, repayments = []) {
  const balances = Object.fromEntries(members.map(m => [m.id, 0]));
  for (const e of expenses) {
    if (!(e.payerId in balances)) continue;
    balances[e.payerId] += Number(e.amount);
    for (const s of e.shares ?? []) if (s.memberId in balances) balances[s.memberId] -= Number(s.amount);
  }
  for (const r of repayments) {
    if (r.fromId in balances) balances[r.fromId] += Number(r.amount);
    if (r.toId in balances) balances[r.toId] -= Number(r.amount);
  }
  return balances;
}

/** Split expense among selected members. Integer remainder is charged to payer. */
export function splitExpense({ amount, participants, payerId, type = 'EQUAL', values = {} }) {
  amount = Math.round(Number(amount));
  if (!Number.isInteger(amount) || amount < 0 || !participants.length) throw new Error('金額與分攤者需有效');
  const raw = participants.map(p => type === 'AMOUNT' ? Number(values[p.id] ?? 0) : type === 'SHARES' ? Number(values[p.id] ?? 1) : 1);
  if (raw.some(x => x < 0) || raw.reduce((a,b)=>a+b,0) <= 0) throw new Error('分攤比例需大於零');
  if (type === 'AMOUNT') {
    const sum = raw.reduce((a,b)=>a+b,0);
    if (sum !== amount) throw new Error('按金額分攤加總需等於總額');
    return participants.map((p,i)=>({ memberId:p.id, amount:raw[i] }));
  }
  const sum = raw.reduce((a,b)=>a+b,0);
  const shares = participants.map((p,i)=>({memberId:p.id,amount:Math.floor(amount*raw[i]/sum)}));
  const remainder = amount - shares.reduce((a,s)=>a+s.amount,0);
  const payer = shares.find(s=>s.memberId===payerId);
  (payer ?? shares[0]).amount += remainder;
  return shares;
}

/** Greedy debtor-creditor matching minimizes transfers for the resulting net balances. */
export function optimizeSettlements(balances) {
  const debtors = Object.entries(balances).filter(([,v])=>v < 0).map(([id,v])=>({id,amount:-v})).sort((a,b)=>b.amount-a.amount);
  const creditors = Object.entries(balances).filter(([,v])=>v > 0).map(([id,v])=>({id,amount:v})).sort((a,b)=>b.amount-a.amount);
  const out=[]; let i=0,j=0;
  while(i<debtors.length && j<creditors.length){
    const amount=Math.min(debtors[i].amount,creditors[j].amount);
    if(amount) out.push({fromId:debtors[i].id,toId:creditors[j].id,amount});
    debtors[i].amount-=amount; creditors[j].amount-=amount;
    if(!debtors[i].amount)i++; if(!creditors[j].amount)j++;
  }
  return out;
}
